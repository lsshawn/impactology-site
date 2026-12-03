/** URLs the diagnostic pages link to and build structured data from. */
export const site = {
	url: 'https://www.impactology.com.au',
	webAppUrl: 'https://app.impactora.com.au',
	apiUrl: 'https://api.impactora.com.au'
} as const;

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			item: `${site.url}${item.path}`
		}))
	};
}

/** impactology's SEO takes one JSON-LD object: wrap several in a graph. */
export const ldGraph = (items: object[]) => ({ '@context': 'https://schema.org', '@graph': items });
