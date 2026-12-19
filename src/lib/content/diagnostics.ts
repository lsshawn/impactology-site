import type { Component } from 'svelte';
import type { Faq } from '$lib/data/faq';

/**
 * One diagnostic page per file in src/content/diagnostics/. The file name is the
 * URL: develop-my-team.md -> /diagnostics/develop-my-team/. Frontmatter follows
 * the columns of slides 31-32 in "Product Roadmap Changes, 2 Sept 2026".
 * Anything written below the frontmatter renders as an "About" section.
 */
export interface Diagnostic {
	slug: string;
	/** The "#" column. Sorts the index page. */
	order: number;
	/** "Diagnostic Name". */
	title: string;
	/** Meta description, at most 160 characters. Falls back to the subheading. */
	description?: string;
	audience: 'Individual' | 'Leader';
	/** "Question to Attract Attention" (slides 27-28). Leads the index card. */
	question: string;
	/** "Shorter Hook" (slides 27-28). */
	hook: string;
	h1: string;
	/** "H2 / Supporting Copy". */
	subheading: string;
	benefits: string[];
	explore: string[];
	get: string[];
	/** "For 1-3", each with a line of subtext. Not `for`: mdsvex turns keys into variables. */
	audiences: { title: string; text: string }[];
	/** In AUD. */
	price: number;
	time: string;
}

interface DiagnosticModule {
	default: Component;
	metadata: Omit<Diagnostic, 'slug'>;
}

const files = import.meta.glob<DiagnosticModule>('/src/content/diagnostics/*.md', { eager: true });
const raw = import.meta.glob<string>('/src/content/diagnostics/*.md', {
	eager: true,
	query: '?raw',
	import: 'default'
});

function check(slug: string, d: Omit<Diagnostic, 'slug'>) {
	const fail = (why: string) => {
		throw new Error(`src/content/diagnostics/${slug}.md: ${why}`);
	};
	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail('file name must be lower-case-with-dashes');
	for (const key of ['title', 'question', 'hook', 'h1', 'subheading', 'time'] as const) {
		if (!d[key]) fail(`missing ${key}`);
	}
	if (d.audience !== 'Individual' && d.audience !== 'Leader')
		fail('audience is Individual or Leader');
	for (const key of ['benefits', 'explore', 'get', 'audiences'] as const) {
		if (!d[key]?.length) fail(`missing ${key}`);
	}
	if (typeof d.price !== 'number') fail('price must be a number');
	if (d.description && d.description.length > 160) fail('description is over 160 characters');
}

const entries = Object.entries(files)
	.map(([path, mod]) => {
		const slug = path.split('/').pop()!.replace('.md', '');
		check(slug, mod.metadata);
		const body = raw[path].replace(/^---\r?\n[\s\S]*?\r?\n---/, '').trim();
		return {
			meta: { ...mod.metadata, slug } as Diagnostic,
			component: body ? mod.default : undefined
		};
	})
	.sort((a, b) => a.meta.order - b.meta.order);

const diagnostics = entries.map((e) => e.meta);

export function getAllDiagnostics(): Diagnostic[] {
	return diagnostics;
}

export function getDiagnostic(slug: string) {
	return entries.find((e) => e.meta.slug === slug);
}

/** "$29", "Free" for a diagnostic Impactora's app admins made free, or "" when the price isn't known. */
export const formatPrice = (d: Pick<ListedDiagnostic, 'price'>) =>
	d.price === null ? '' : d.price === 0 ? 'Free' : `$${d.price}`;

/** What every report gives, for a page without its own copy. */
const REPORT_GETS = [
	'Personalised report',
	'Your strengths and where to improve first',
	'Practical next steps'
];

/** A diagnostic as the site shows it: its file's copy (or one built from the api), the live price and photo. */
export interface ListedDiagnostic extends Omit<Diagnostic, 'price'> {
	price: number | null;
	/** The admin's cover photo, else the file's photo, else null. */
	image: string | null;
}

/** The subset of the api's row the site uses. Matches LiveDiagnostic in $lib/server. */
export interface LiveRow {
	slug: string;
	title: string;
	audience: 'Individual' | 'Leader';
	description: string;
	coverImage: string | null;
	explore: string[];
	timeLabel: string;
	price: number | null;
}

const filePhoto = (slug: string) => `/images/diagnostics/${slug}.webp`;

/**
 * One diagnostic: its file's copy when there is one, else a page built from
 * what an app admin set in Impactora (title, description, categories). Without
 * a file there are no benefits or "who it's for", and the page leaves them out.
 */
export function listed(row: LiveRow): ListedDiagnostic {
	const file = getDiagnostic(row.slug)?.meta;
	if (file)
		return {
			...file,
			price: row.price ?? file.price,
			image: row.coverImage ?? filePhoto(row.slug)
		};
	return {
		slug: row.slug,
		order: 0,
		title: row.title,
		description: row.description.slice(0, 160) || undefined,
		audience: row.audience,
		question: row.description,
		// The card shows the question over the photo; a hook would only repeat it.
		hook: '',
		h1: row.title,
		subheading: row.description,
		benefits: [],
		explore: row.explore,
		get: REPORT_GETS,
		audiences: [],
		price: row.price,
		time: row.timeLabel,
		image: row.coverImage
	};
}

/**
 * The diagnostics to list: the api's live ones in its order, so one switched
 * off in Impactora leaves the site and a new one joins it. When the api has
 * never answered (null), every file at its own price.
 */
export function listDiagnostics(live: LiveRow[] | null): ListedDiagnostic[] {
	if (!live) return diagnostics.map((d) => ({ ...d, image: filePhoto(d.slug) }));
	return live.map(listed);
}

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
