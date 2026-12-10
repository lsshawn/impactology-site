import { site } from '$lib/data/site';

/**
 * What each diagnostic costs, from the Impactora api: the price its checkout
 * charges, which Impactora's app admins set (app-admin → Diagnostics →
 * Prices). Read fresh on every page build: the pages are cached by ISR, and
 * the api asks for a rebuild when a price changes. The last good reply covers
 * an api that is down. A slug with no amount there (the price was set in its
 * env) keeps the price in its src/content/diagnostics/*.md file. 0 is a free diagnostic: the api sends
 * its Start to the app's sign-in instead of Stripe.
 */
const API = `${site.apiUrl}/v1/diagnostics/prices`;

/** Dollars by slug. */
export type Prices = Record<string, number>;

let lastGood: Prices | null = null;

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
	try {
		const res = await fetcher(API, { signal: AbortSignal.timeout(2500) });
		const prices = res.ok ? toPrices(await res.json()) : null;
		if (!prices) return lastGood ?? {};
		lastGood = prices;
		return prices;
	} catch {
		return lastGood ?? {};
	}
}
