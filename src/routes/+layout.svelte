<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let { children } = $props();
	// Pages that set `bare` (the sample diagnostic report) bring their own chrome.
	let bare = $derived(!!page.data.bare);
</script>

{#if bare}
	{@render children()}
{:else}
	<Header />
	<main class="min-h-screen">
		{@render children()}
	</main>
	<Footer />
{/if}
