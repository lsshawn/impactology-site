export interface Faq {
	question: string;
	/** HTML answer, rendered as-is and flattened to text for FAQPage JSON-LD. */
	answer: string;
}

export function faqJsonLd(faqs: Faq[]) {
	return {
		'@type': 'FAQPage',
		mainEntity: faqs.map((f) => ({
			'@type': 'Question',
			name: f.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: f.answer
					.replace(/<li>/g, '\n- ')
					.replace(/<br>/g, '\n')
					.replace(/<[^>]+>/g, '')
					.replace(/\n{2,}/g, '\n')
					.trim()
			}
		}))
	};
}
