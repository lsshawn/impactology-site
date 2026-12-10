import { site } from '$lib/data/site';

/**
 * What each diagnostic costs, from the Impactora api: the price its checkout
 * charges, which Impactora's app admins set (app-admin → Diagnostics →
 * Prices). Kept for a minute per instance. A slug with no amount there (the
 * api is down, or the price was set in its env) keeps the price in its
 * src/content/diagnostics/*.md file. 0 is a free diagnostic: the api sends
 * its Start to the app's sign-in instead of Stripe.
 */
const API = `${site.apiUrl}/v1/diagnostics/prices`;
const TTL_MS = 60_000;

/** Dollars by slug. */
export type Prices = Record<string, number>;

let kept: { at: number; prices: Prices } | null = null;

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

export async function loadDiagnosticPrices(fetcher: typeof fetch = fetch): Promise<Prices> {
	if (kept && Date.now() - kept.at < TTL_MS) return kept.prices;
	try {
		const res = await fetcher(API, { signal: AbortSignal.timeout(2500) });
		const prices = res.ok ? toPrices(await res.json()) : null;
		if (!prices) return kept?.prices ?? {};
		kept = { at: Date.now(), prices };
		return prices;
	} catch {
		return kept?.prices ?? {};
	}
}
