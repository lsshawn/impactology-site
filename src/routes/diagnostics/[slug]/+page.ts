import { error } from '@sveltejs/kit';
import { getAllDiagnostics, getDiagnostic } from '$lib/content/diagnostics';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => getAllDiagnostics().map((d) => ({ slug: d.slug }));

export const load: PageLoad = ({ params }) => {
	const entry = getDiagnostic(params.slug);
	if (!entry) error(404, 'Diagnostic not found');
	return { diagnostic: entry.meta, component: entry.component };
};
