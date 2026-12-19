import { site } from '$lib/data/site';
import type { DiagnosticPage, LiveDiagnostic } from '$lib/content/diagnostics';

/**
 * The live diagnostics from the Impactora api: which are published and
 * switched on, their price, cover photo and landing page, all edited by
 * Impactora's app admins. Read fresh on every page build: the pages are cached
 * by ISR, and the api asks for a rebuild when a diagnostic or a price changes.
 * The last good reply covers an api that is down. A price of 0 is a free
 * diagnostic: the api sends its Start to the app's sign-in instead of Stripe.
 */
const API = `${site.apiUrl}/v1/diagnostics/prices`;

let lastLive: LiveDiagnostic[] | null = null;

const strings = (v: unknown) =>
	Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
const text = (v: unknown) => (typeof v === 'string' ? v : '');

function toPage(p: Record<string, unknown> | null | undefined, title: string): DiagnosticPage {
	return {
		question: text(p?.question),
		hook: text(p?.hook),
		h1: text(p?.h1) || title,
		subheading: text(p?.subheading),
		benefits: strings(p?.benefits),
		explore: strings(p?.explore),
		get: strings(p?.get),
		audiences: Array.isArray(p?.audiences)
			? p.audiences
					.filter((a) => a && typeof a.title === 'string')
					.map((a) => ({ title: a.title, text: text(a.text) }))
			: []
	};
}

/** The api's list, or null when it isn't the shape we expect. Only AUD amounts count as a price. */
export function toLive(body: unknown): LiveDiagnostic[] | null {
	const rows = (body as { diagnostics?: unknown } | null)?.diagnostics;
	if (!Array.isArray(rows)) return null;
	return rows
		.filter((r) => r && typeof r.slug === 'string' && typeof r.title === 'string')
		.map((r) => ({
			slug: r.slug,
			title: r.title,
			audience: r.audience === 'Leader' ? 'Leader' : 'Individual',
			description: text(r.description),
			coverImage:
				typeof r.coverImage === 'string' && r.coverImage.startsWith('https://')
					? r.coverImage
					: null,
			timeLabel: text(r.timeLabel),
			price:
				typeof r.amount === 'number' && r.amount >= 0 && String(r.currency).toLowerCase() === 'aud'
					? r.amount / 100
					: null,
			page: toPage(r.page, r.title)
		}));
}

/** Every live diagnostic, or null when the api is down and has never answered this instance. */
export async function loadLiveDiagnostics(
	fetcher: typeof fetch = fetch
): Promise<LiveDiagnostic[] | null> {
	try {
		const res = await fetcher(API, { signal: AbortSignal.timeout(2500) });
		const live = res.ok ? toLive(await res.json()) : null;
		if (!live) return lastLive;
		lastLive = live;
		return live;
	} catch {
		return lastLive;
	}
}
