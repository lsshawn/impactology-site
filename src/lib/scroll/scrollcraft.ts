type Api = { destroy(): void };
type SC = { mount(root: HTMLElement): Api };

/**
 * Mounts the vendored scroll engine (static/scroll/scrollcraft.js) on one element.
 * The engine reads the DOM once, so wrap the element in a {#key} when its markup
 * changes on client navigation.
 */
export function scrollcraft(node: HTMLElement) {
	let api: Api | undefined;
	let dead = false;
	const start = () => {
		if (!dead) api = (window as unknown as { ScrollCraft: SC }).ScrollCraft.mount(node);
	};
	if ('ScrollCraft' in window) start();
	else
		document
			.querySelector('script[src="/scroll/scrollcraft.js"]')
			?.addEventListener('load', start, { once: true });
	return {
		destroy() {
			dead = true;
			api?.destroy();
		}
	};
}
