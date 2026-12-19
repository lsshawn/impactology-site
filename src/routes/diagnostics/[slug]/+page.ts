import { error } from '@sveltejs/kit';
import { getDiagnostic, listDiagnostics, listed } from '$lib/content/diagnostics';
import type { PageLoad } from './$types';

/**
 * A live diagnostic: its file's copy, or a page built from what an app admin
 * set in Impactora. One switched off there is gone. With the api down, the
 * file at its own price.
 */
export const load: PageLoad = ({ params, data }) => {
	const entry = getDiagnostic(params.slug);
	if (data.row) return { diagnostic: listed(data.row), component: entry?.component };
	if (!data.known && entry) {
		const diagnostic = listDiagnostics(null).find((d) => d.slug === params.slug)!;
		return { diagnostic, component: entry.component };
	}
	error(404, 'Diagnostic not found');
};
