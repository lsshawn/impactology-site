import { error } from '@sveltejs/kit';
import { sampleReport } from '$lib/content/sample-report';
import type { EntryGenerator, PageLoad } from './$types';

// Mock: only one diagnostic has a sample report so far.
export const entries: EntryGenerator = () => [{ slug: sampleReport.slug }];

export const load: PageLoad = ({ params }) => {
	if (params.slug !== sampleReport.slug) error(404, 'No sample report for this diagnostic');
	// bare: no site header or footer, the report stands alone
	return { report: sampleReport, bare: true };
};
