import { site } from '$lib/data/site';

/**
 * The live diagnostics from the Impactora api: which are published and
 * switched on, their price (which Impactora's app admins set), cover photo and
 * categories. Read fresh on every page build: the pages are cached by ISR, and
 * the api asks for a rebuild when a diagnostic or a price changes. The last
 * good reply covers an api that is down. A slug with no amount (the price was
 * set in the api's env) keeps the price in its src/content/diagnostics/*.md
 * file. 0 is a free diagnostic: the api sends its Start to the app's sign-in
 * instead of Stripe.
 */
const API = `${site.apiUrl}/v1/diagnostics/prices`;

/** Dollars by slug. */
export type Prices = Record<string, number>;

/** A live diagnostic as the api lists it: published and switched on, in the app admin's order. */
export interface LiveDiagnostic {
	slug: string;
	title: string;
	audience: 'Individual' | 'Leader';
	description: string;
	/** The cover photo an app admin uploaded, or null. */
	coverImage: string | null;
	/** Its category names. */
	explore: string[];
	timeLabel: string;
	/** Dollars, or null when the api doesn't know the amount. */
	price: number | null;
}

let lastLive: LiveDiagnostic[] | null = null;

/** The api's list as live diagnostics, or null when it isn't the shape we expect. */
export function toLive(body: unknown): LiveDiagnostic[] | null {
	const rows = (body as { diagnostics?: unknown } | null)?.diagnostics;
	if (!Array.isArray(rows)) return null;
	const prices = toPrices(body) ?? {};
	return rows
		.filter((r) => r && typeof r.slug === 'string' && typeof r.title === 'string')
		.map((r) => ({
			slug: r.slug,
			title: r.title,
			audience: r.audience === 'Leader' ? 'Leader' : 'Individual',
			description: typeof r.description === 'string' ? r.description : '',
			coverImage:
				typeof r.coverImage === 'string' && r.coverImage.startsWith('https://')
					? r.coverImage
					: null,
			explore: Array.isArray(r.explore)
				? r.explore.filter((x: unknown) => typeof x === 'string')
				: [],
			timeLabel: typeof r.timeLabel === 'string' ? r.timeLabel : '',
			price: prices[r.slug] ?? null
		}));
}

/**
 * Every live diagnostic from the api, or null when the api is down and has
 * never answered. Null means "don't know": the pages fall back to the files.
 */
export async function loadLiveDiagnostics(
	fetcher: typeof fetch = fetch
): Promise<LiveDiagnostic[] | null> {
	try {
		const res = await fetcher(API, { signal: AbortSignal.timeout(2500) });
		const body = res.ok ? await res.json() : null;
		const live = body ? toLive(body) : null;
		if (!live) return lastLive;
		lastLive = live;
		return live;
	} catch {
		return lastLive;
	}
}

/** The api's reply as dollars by slug, or null when it isn't the shape we expect. Only AUD amounts count. */
export function toPrices(body: unknown): Prices | null {
	const rows = (body as { diagnostics?: unknown } | null)?.diagnostics;
	if (!Array.isArray(rows)) return null;
	const prices: Prices = {};
	for (const r of rows) {
		if (
			r &&
			typeof r.slug === 'string' &&
			typeof r.amount === 'number' &&
			r.amount >= 0 &&
			String(r.currency).toLowerCase() === 'aud'
		)
			prices[r.slug] = r.amount / 100;
	}
	return prices;
}
