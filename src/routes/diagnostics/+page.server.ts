import { error } from '@sveltejs/kit';
import { toDiagnostic } from '$lib/content/diagnostics';
import { loadLiveDiagnostics } from '$lib/server/diagnostic-prices';
import type { PageServerLoad } from './$types';

// Rebuilt when Impactora's api says a diagnostic or a price changed (it sends
// ISR_BYPASS_TOKEN as x-prerender-revalidate), and at least every 5 minutes without it.
// A failed rebuild throws, and Vercel keeps serving the last good page.
export const config = { isr: { expiration: 300, bypassToken: process.env.ISR_BYPASS_TOKEN } };

export const load: PageServerLoad = async () => {
	const live = await loadLiveDiagnostics();
	if (!live) error(503, 'The diagnostics are unavailable right now. Please try again shortly.');
	return { diagnostics: live.map(toDiagnostic) };
};
