import { error } from '@sveltejs/kit';
import { getAllDiagnostics, getDiagnostic } from '$lib/content/diagnostics';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => getAllDiagnostics().map((d) => ({ slug: d.slug }));

/** The page's file, at the price checkout charges (from +page.server.ts) when the api has one. */
export const load: PageLoad = ({ params, data }) => {
	const entry = getDiagnostic(params.slug);
	if (!entry) error(404, 'Diagnostic not found');
	const price = data.price ?? entry.meta.price;
	return { diagnostic: { ...entry.meta, price }, component: entry.component };
};
