import { loadDiagnosticPrices } from '$lib/server/diagnostic-prices';
import type { PageServerLoad } from './$types';

// Rebuilt when Impactora's api says a price changed (it sends ISR_BYPASS_TOKEN
// as x-prerender-revalidate), and at least every 5 minutes without it.
export const config = { isr: { expiration: 300, bypassToken: process.env.ISR_BYPASS_TOKEN } };

export const load: PageServerLoad = async ({ params }) => {
	const prices = await loadDiagnosticPrices();
	return { price: prices[params.slug] ?? null };
};
