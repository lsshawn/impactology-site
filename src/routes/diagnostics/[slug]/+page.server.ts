import { error } from '@sveltejs/kit';
import { toDiagnostic } from '$lib/content/diagnostics';
import { loadLiveDiagnostics } from '$lib/server/diagnostic-prices';
import type { PageServerLoad } from './$types';

// Rebuilt when Impactora's api says a diagnostic or a price changed (it sends
// ISR_BYPASS_TOKEN as x-prerender-revalidate), and at least every 5 minutes without it.
// A failed rebuild throws, and Vercel keeps serving the last good page.
export const config = { isr: { expiration: 300, bypassToken: process.env.ISR_BYPASS_TOKEN } };

/** A live diagnostic. One switched off in Impactora, or never published, is not found. */
export const load: PageServerLoad = async ({ params }) => {
	const live = await loadLiveDiagnostics();
	if (!live) error(503, 'This diagnostic is unavailable right now. Please try again shortly.');
	const row = live.find((d) => d.slug === params.slug);
	if (!row) error(404, 'Diagnostic not found');
	return { diagnostic: toDiagnostic(row) };
};
