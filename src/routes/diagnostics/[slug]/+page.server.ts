import { loadDiagnosticPrices } from '$lib/server/diagnostic-prices';
import type { PageServerLoad } from './$types';

// Rebuilt at most every 5 minutes, so a price set in Impactora's app-admin shows without a deploy.
export const config = { isr: { expiration: 300 } };

export const load: PageServerLoad = async ({ params }) => {
	const prices = await loadDiagnosticPrices();
	return { price: prices[params.slug] ?? null };
};
