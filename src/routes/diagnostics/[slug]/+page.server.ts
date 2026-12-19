import { loadLiveDiagnostics } from '$lib/server/diagnostic-prices';
import type { PageServerLoad } from './$types';

// Rebuilt when Impactora's api says a diagnostic or a price changed (it sends
// ISR_BYPASS_TOKEN as x-prerender-revalidate), and at least every 5 minutes without it.
export const config = { isr: { expiration: 300, bypassToken: process.env.ISR_BYPASS_TOKEN } };

/** The api's row for this slug; known: false when the api has never answered. */
export const load: PageServerLoad = async ({ params }) => {
	const live = await loadLiveDiagnostics();
	return { known: live !== null, row: live?.find((d) => d.slug === params.slug) ?? null };
};
