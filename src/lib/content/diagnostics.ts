import type { Faq } from '$lib/data/faq';

/**
 * The diagnostics come from Impactora: which are live, their price, cover
 * photo and landing page copy. App admins edit all of it in Impactora's App
 * Admin → Diagnostics, and the api asks this site to rebuild when they publish.
 */

/** A diagnostic's landing page copy. The api fills empty parts from the title, description and categories. */
export interface DiagnosticPage {
	/** The card's question, over the photo. */
	question: string;
	/** The card's line under the photo. May be empty. */
	hook: string;
	h1: string;
	subheading: string;
	benefits: string[];
	explore: string[];
	get: string[];
	audiences: { title: string; text: string }[];
}

/** A live diagnostic as the api lists it, in the app admins' order. */
export interface LiveDiagnostic {
	slug: string;
	title: string;
	audience: 'Individual' | 'Leader';
	/** The admin's short description. */
	description: string;
	/** The cover photo, or null. */
	coverImage: string | null;
	timeLabel: string;
	/** Dollars, or null when the api doesn't know the amount. */
	price: number | null;
	page: DiagnosticPage;
}

/** A diagnostic as the pages use it. */
export interface Diagnostic extends DiagnosticPage {
	slug: string;
	title: string;
	/** Meta description, at most 160 characters. */
	description: string;
	audience: 'Individual' | 'Leader';
	price: number | null;
	time: string;
	image: string | null;
}

export function toDiagnostic(row: LiveDiagnostic): Diagnostic {
	return {
		...row.page,
		slug: row.slug,
		title: row.title,
		description: (row.description || row.page.subheading).slice(0, 160),
		audience: row.audience,
		price: row.price,
		time: row.timeLabel,
		image: row.coverImage
	};
}

/** "$29", "Free" for a diagnostic Impactora's app admins made free, or "" when the price isn't known. */
export const formatPrice = (d: Pick<Diagnostic, 'price'>) =>
	d.price === null ? '' : d.price === 0 ? 'Free' : `$${d.price}`;

/** The same four questions on every diagnostic page (slide 30: "Standard across all diagnostics"). */
export function diagnosticFaqs(d: Pick<Diagnostic, 'time'>): Faq[] {
	return [
		{
			question: 'How long does the diagnostic take?',
			answer: `<p>About ${d.time}. Most people finish in one sitting.</p>`
		},
		{
			question: 'What happens after I purchase?',
			answer:
				'<p>You go straight into the questions. Your report is ready the moment you finish.</p>'
		},
		{
			question: 'Is the report personalised?',
			answer: '<p>Yes. Your score, insights and next steps come from your own answers.</p>'
		},
		{
			question: 'Do I need to prepare?',
			answer: '<p>No. Answer honestly, based on where you are today.</p>'
		}
	];
}
