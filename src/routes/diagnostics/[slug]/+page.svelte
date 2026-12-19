<script lang="ts">
	import Icon from '@iconify/svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import SEO from '$lib/components/SEO.svelte';
	import { breadcrumbJsonLd, ldGraph, site } from '$lib/data/site';
	import { faqJsonLd } from '$lib/data/faq';
	import { diagnosticFaqs, formatPrice } from '$lib/content/diagnostics';
	import { scrollcraft } from '$lib/scroll/scrollcraft';

	let { data } = $props();
	let d = $derived(data.diagnostic);
	let Body = $derived(data.component);
	let price = $derived(formatPrice(d));
	let faqs = $derived(diagnosticFaqs(d));
	let path = $derived(`/diagnostics/${d.slug}/`);
	let url = $derived(`${site.url}${path}`);

	// Icon tiles from the mock: a soft tint behind a solid icon, cycled per item
	const tints = {
		blue: { bg: '#e8f0ff', fg: '#1f5fee' },
		green: { bg: '#e3f6ec', fg: '#1f9d63' },
		purple: { bg: '#efe8fd', fg: '#7c4ddc' },
		red: { bg: '#fde9ea', fg: '#e5484d' }
	};
	type Tile = { icon: string; tint: keyof typeof tints };
	const exploreTiles: Tile[] = [
		{ icon: 'ph:target-bold', tint: 'blue' },
		{ icon: 'ph:users-three-fill', tint: 'green' },
		{ icon: 'ph:gear-six-fill', tint: 'purple' },
		{ icon: 'ph:chats-circle-fill', tint: 'red' }
	];
	const getTiles: Tile[] = [
		{ icon: 'ph:chart-bar-fill', tint: 'green' },
		{ icon: 'ph:file-text-fill', tint: 'purple' },
		{ icon: 'ph:lightbulb-fill', tint: 'red' }
	];
	const pdfTile: Tile = { icon: 'ph:download-simple-bold', tint: 'blue' };
	const audienceIcons = ['ph:graduation-cap-fill', 'ph:chart-bar-fill', 'ph:users-three-fill'];
	const tile = (t: Tile[], i: number) => t[i % t.length];

	// Sample numbers for the report preview card, not anyone's result. The overall score is their mean.
	const sampleScores = [82, 68, 78];
	const barColours = ['#34c38f', '#3b6fe0', '#f5b73b'];
	const overall = Math.round(sampleScores.reduce((a, b) => a + b, 0) / sampleScores.length);
	let bars = $derived(
		d.explore
			.slice(0, sampleScores.length)
			.map((label, i) => ({ label, score: sampleScores[i], colour: barColours[i] }))
	);

	// The api makes a Stripe Checkout session and redirects there. Paid, it sends the buyer to the
	// app to sign in and start. A diagnostic that can't be sold comes back with ?error=unavailable.
	let startUrl = $derived(
		`${site.apiUrl}/v1/diagnostics/checkout?slug=${encodeURIComponent(d.slug)}`
	);
	// Pages may be prerendered, so the query is only read in the browser.
	let unavailable = $derived(browser && page.url.searchParams.get('error') === 'unavailable');
</script>

<svelte:head>
	<link rel="stylesheet" href="/scroll/scrollcraft.css" />
	<script src="/scroll/scrollcraft.js"></script>
</svelte:head>

<SEO
	title="{d.title} Diagnostic | IMPACTORA"
	description={d.description ?? d.subheading}
	canonical={url}
	jsonLd={ldGraph([
		{
			'@type': 'Product',
			'@id': `${url}#diagnostic`,
			name: `${d.title} Diagnostic`,
			description: d.description ?? d.subheading,
			url,
			brand: { '@type': 'Brand', name: 'IMPACTORA' },
			...(d.price !== null && {
				offers: {
					'@type': 'Offer',
					price: d.price,
					priceCurrency: 'AUD',
					availability: 'https://schema.org/InStock',
					url
				}
			})
		},
		breadcrumbJsonLd([
			{ name: 'Diagnostics', path: '/diagnostics/' },
			{ name: d.title, path }
		]),
		faqJsonLd(faqs)
	])}
/>

{#snippet iconTile(t: Tile, size: 'md' | 'lg')}
	<span
		class="icon-tile icon-tile--{size}"
		style="--tile-bg: {tints[t.tint].bg}; --tile-fg: {tints[t.tint].fg}"
		aria-hidden="true"
	>
		<Icon icon={t.icon} />
	</span>
{/snippet}

{#snippet startButton()}
	<a
		href={startUrl}
		class="start-btn"
		data-umami-event="diagnostic_start_click"
		data-umami-event-slug={d.slug}
	>
		Start your diagnostic
		<Icon icon="ph:arrow-right-bold" />
	</a>
{/snippet}

{#snippet secureLine()}
	{#if unavailable}
		<p role="alert" class="text-sm font-semibold text-red-700">
			This diagnostic can't be bought right now. Please try again later or contact us.
		</p>
	{/if}
	<p class="flex items-center gap-2 text-sm text-slate-600">
		<Icon icon="ph:lock-simple" />
		{d.price === 0 ? 'Free · Sign in to start' : 'Secure checkout · Instant access'}
	</p>
{/snippet}

{#key d.slug}
	<div class="dx" use:scrollcraft>
		<!-- Hero: badge, question, benefits, price row, button, report card -->
		<section class="hero relative overflow-hidden" data-sc-act="flow">
			<div
				class="container-custom relative grid items-center gap-10 py-8 md:py-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]"
			>
				<div class="flex flex-col gap-5">
					<nav
						aria-label="Breadcrumb"
						class="enter flex items-center gap-2 text-sm text-slate-600"
						style="--d: 0ms"
					>
						<a href="/diagnostics/" class="text-blue-700 hover:underline">Diagnostics</a>
						<Icon icon="ph:caret-right" class="text-xs" />
						<span>{d.title}</span>
					</nav>

					<span
						style="--d: 60ms"
						class="enter w-fit rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold tracking-wide text-blue-800 uppercase"
					>
						{d.price === 0 ? 'Free diagnostic' : 'Paid diagnostic'}
					</span>

					<h1
						style="--d: 120ms"
						class="enter text-[2.125rem] leading-[1.08] tracking-tight text-navy md:text-[2.875rem]"
					>
						{d.h1}
					</h1>

					<p class="enter max-w-xl text-lg text-slate-600" style="--d: 220ms">{d.subheading}</p>

					{#if d.benefits.length}
						<ul class="flex flex-col gap-2.5">
							{#each d.benefits as benefit, i (benefit)}
								<li
									class="enter flex items-center gap-3 text-lg text-slate-700"
									style="--d: {300 + i * 70}ms"
								>
									<Icon icon="ph:check-circle-fill" class="shrink-0 text-2xl text-blue-600" />
									{benefit}
								</li>
							{/each}
						</ul>
					{/if}

					<ul
						class="enter flex flex-wrap items-center gap-x-6 gap-y-3 text-lg text-navy sm:gap-x-0"
						style="--d: 520ms"
					>
						{#if price}
							<li class="flex items-center gap-2 font-bold sm:pr-5">
								<Icon icon="ph:tag" class="text-2xl text-blue-600" />
								{price}
							</li>
						{/if}
						<li class="flex items-center gap-2 border-slate-300 sm:border-l sm:px-5">
							<Icon icon="ph:clock" class="text-2xl text-blue-600" />
							{d.time}
						</li>
						<li class="flex items-center gap-2 border-slate-300 sm:border-l sm:pl-5">
							<Icon icon="ph:file-text" class="text-2xl text-blue-600" />
							Personalised report
						</li>
					</ul>

					<div
						class="enter flex flex-col gap-3 [&_.start-btn]:w-full sm:[&_.start-btn]:w-fit"
						style="--d: 600ms"
					>
						{@render startButton()}
						{@render secureLine()}
					</div>
				</div>

				<div class="relative flex justify-center py-8 lg:justify-end lg:pr-6">
					<div class="petals hero-petals" aria-hidden="true">
						{#each [-62, -38, -14, 14, 38, 62] as angle, i (angle)}
							<span style="--a: {angle}deg; --i: {i}"></span>
						{/each}
					</div>
					<div class="card-enter">
						<div class="card-float">
							<div class="tilt-wrap" data-sc-tilt="6">
								<div class="report-card">
									<div class="flex items-center justify-between gap-3">
										<img
											src="/images/diagnostics/impactora-logo.webp"
											alt="IMPACTORA"
											width="225"
											height="43"
											class="h-5 w-auto"
										/>
										<span
											class="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
										>
											Sample
										</span>
									</div>
									<p class="mt-4 text-xl leading-snug font-bold text-navy">{d.title} Report</p>

									<div class="relative mx-auto my-5 size-44">
										<svg viewBox="0 0 120 120" class="size-full -rotate-90" aria-hidden="true">
											<defs>
												<linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
													<stop offset="0%" stop-color="#22c3a6" />
													<stop offset="100%" stop-color="#5ad4ff" />
												</linearGradient>
											</defs>
											<circle
												cx="60"
												cy="60"
												r="52"
												fill="none"
												stroke="#eef1f5"
												stroke-width="11"
											/>
											<circle
												cx="60"
												cy="60"
												r="52"
												fill="none"
												stroke="url(#ring-grad)"
												stroke-width="11"
												stroke-linecap="round"
												pathLength="100"
												class="ring-draw"
												style="--score: {overall}"
											/>
										</svg>
										<div class="absolute inset-0 flex flex-col items-center justify-center">
											<span
												class="count text-5xl leading-none font-bold text-navy"
												style="--to: {overall}"><span class="sr-only">{overall}</span></span
											>
											<span class="mt-1 text-sm text-slate-600">out of 100</span>
										</div>
									</div>

									<ul class="flex flex-col gap-4">
										{#each bars as bar, i (bar.label)}
											<li>
												<div class="mb-1.5 flex justify-between gap-3 text-sm text-navy">
													<span>{bar.label}</span>
													<span class="font-bold">{bar.score}</span>
												</div>
												<div class="h-2 rounded-full bg-slate-100">
													<div
														class="bar-fill h-2 rounded-full"
														style="width: {bar.score}%; background: {bar.colour}; --i: {i}"
													></div>
												</div>
											</li>
										{/each}
									</ul>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- What you'll explore -->
		<section class="py-12 md:py-16">
			<div class="container-custom">
				<div data-sc-in>
					<h2 class="section-title">What you’ll explore</h2>
					<p class="section-sub">Each area gets its own score in your report.</p>
				</div>
				<ul
					class="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3"
					data-sc-in
					data-sc-stagger="90"
				>
					{#each d.explore as item, i (i)}
						<li class="flex items-center gap-4">
							{@render iconTile(tile(exploreTiles, i), 'lg')}
							<span class="text-lg font-bold text-navy">{item}</span>
						</li>
					{/each}
				</ul>
			</div>
		</section>

		<!-- What you'll get -->
		<section class="pb-12 md:pb-16">
			<div class="container-custom">
				<div data-sc-in>
					<h2 class="section-title">What you’ll get</h2>
					<p class="section-sub">
						A personalised report with practical guidance for your next step.
					</p>
				</div>
				<ul class="mt-8 grid gap-4 sm:grid-cols-2" data-sc-in data-sc-stagger="90">
					{#each d.get as item, i (item)}
						<li class="get-card">
							{@render iconTile(tile(getTiles, i), 'md')}
							<span class="text-lg font-bold text-navy">{item}</span>
						</li>
					{/each}
					<li class="get-card">
						{@render iconTile(pdfTile, 'md')}
						<span>
							<span class="block text-lg font-bold text-navy">Downloadable report</span>
							<span class="block text-slate-600">A PDF to keep and revisit any time.</span>
						</span>
					</li>
				</ul>
			</div>
		</section>

		{#if Body}
			<section class="pb-12 md:pb-16">
				<div class="container-custom prose max-w-3xl" data-sc-in>
					<Body />
				</div>
			</section>
		{/if}

		<!-- Who it's for: only on a page with its own file -->
		{#if d.audiences.length}
			<section class="pb-12 md:pb-16">
				<div class="container-custom">
					<h2 class="section-title" data-sc-in>Who it’s for</h2>
					<ul class="mt-8 grid gap-8 md:grid-cols-3 md:gap-0" data-sc-in data-sc-stagger="110">
						{#each d.audiences as a, i (a.title)}
							<li class="audience">
								<Icon
									icon={audienceIcons[i % audienceIcons.length]}
									class="shrink-0 text-4xl text-blue-600"
								/>
								<div>
									<h3 class="mb-1 text-lg text-navy">{a.title}</h3>
									<p class="text-slate-600">{a.text}</p>
								</div>
							</li>
						{/each}
					</ul>
				</div>
			</section>
		{/if}

		<!-- Trust strip -->
		<section class="bg-[#f5f8fd] py-6">
			<ul
				class="container-custom grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
				data-sc-in
				data-sc-stagger="80"
			>
				<li class="strip-item">
					<Icon icon="ph:shield-check" class="shrink-0 text-3xl text-blue-600" />
					<span><strong>Evidence-based</strong> Built on proven frameworks</span>
				</li>
				<li class="strip-item">
					<Icon icon="ph:users-three" class="shrink-0 text-3xl text-blue-600" />
					<span
						><strong>Designed for {d.audience === 'Leader' ? 'leaders' : 'individuals'}</strong>
						Made for where you are now</span
					>
				</li>
				<li class="strip-item">
					<Icon icon="ph:lightbulb" class="shrink-0 text-3xl text-blue-600" />
					<span><strong>Practical and actionable</strong> Real-world guidance</span>
				</li>
				<li class="strip-item">
					<Icon icon="ph:squares-four" class="shrink-0 text-3xl text-blue-600" />
					<span><strong>Part of the IMPACTORA platform</strong> Tools for every stage</span>
				</li>
			</ul>
		</section>

		<!-- FAQ -->
		<section class="py-12 md:py-16">
			<div class="container-custom grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-14">
				<div data-sc-in>
					<h2 class="section-title">Frequently asked questions</h2>
					<p class="section-sub">Everything you need to know about the {d.title} Diagnostic.</p>
				</div>
				<div class="flex flex-col gap-2" data-sc-in data-sc-stagger="70">
					{#each faqs as faq (faq.question)}
						<details class="faq group rounded-lg border border-slate-200 px-4">
							<summary
								class="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-medium text-navy"
							>
								{faq.question}
								<Icon
									icon="ph:plus"
									class="shrink-0 text-blue-700 transition-transform group-open:rotate-45"
								/>
							</summary>
							<div class="pb-4 text-slate-600">
								<!-- eslint-disable-next-line svelte/no-at-html-tags -- static copy from $lib/data -->
								{@html faq.answer}
							</div>
						</details>
					{/each}
				</div>
			</div>
		</section>

		<!-- Closing band: wipes up into place, petals sway with the scroll -->
		<section class="pb-12 md:pb-16" data-sc-act="flow">
			<div class="container-custom">
				<div class="cta-band" data-sc-reveal="up" data-sc-reveal-at="0.04 0.32">
					<div class="petals petals--band" aria-hidden="true">
						{#each [-50, -25, 0, 25, 50] as angle (angle)}
							<span style="--a: {angle}deg"></span>
						{/each}
					</div>
					<div class="relative">
						<h2 class="text-2xl text-navy md:text-3xl">Take the next step.</h2>
						<p class="mt-1 text-slate-600">
							{#if d.price === 0}
								Get your personalised {d.title} report, free.
							{:else if d.price === null}
								Get your personalised {d.title} report.
							{:else}
								Get your personalised {d.title} report for just {price}.
							{/if}
						</p>
					</div>
					<div class="relative flex flex-col gap-3 lg:items-end">
						<div class="flex flex-wrap items-center gap-x-6 gap-y-3">
							{#if price}
								<span class="flex items-center gap-2 text-2xl font-bold text-navy">
									<Icon icon="ph:tag" class="text-blue-600" />
									{price}
								</span>
							{/if}
							<span class="flex items-center gap-2 text-lg text-navy">
								<Icon icon="ph:clock" class="text-xl text-blue-600" />
								{d.time}
							</span>
							{@render startButton()}
						</div>
						{@render secureLine()}
					</div>
				</div>
			</div>
		</section>
	</div>
{/key}

<style>
	/* The engine's tokens, set to this page's colours so its reset matches the site.
	   html:root outranks the engine's own :root: on client navigation scrollcraft.css is
	   added after this sheet, and its dark canvas would otherwise win. */
	:global(html:root) {
		--sc-canvas: #ffffff;
		--sc-surface: #f5f8fd;
		--sc-ink: #0f1b3d;
		--sc-ink-soft: #475569;
		--sc-accent: #1f5fee;
		--sc-accent-ink: #ffffff;
		--sc-font-display: var(--font-body);
		--sc-font-text: var(--font-body);
	}

	/* The diagnostic pages use the slide 30 look: bold DM Sans headings, navy ink, blue CTA */
	.dx :global(:is(h1, h2, h3)) {
		font-family: var(--font-body);
		font-weight: 700;
	}
	.dx :global(.text-navy) {
		color: #0f1b3d;
	}

	/* --o runs 0 to 1 as the hero scrolls away; the card lifts and the petals sink */
	.hero {
		--o: clamp(0, (var(--sc-p, 0) - 0.5) * 2, 1);
		background:
			radial-gradient(60% 80% at 80% 40%, #dbe9ff 0%, transparent 70%),
			linear-gradient(180deg, #f6f9ff 0%, #edf4ff 100%);
	}

	/* Soft blue petals fanned out from below the report card */
	.petals {
		position: absolute;
		pointer-events: none;
	}
	.hero-petals {
		left: 50%;
		bottom: 12%;
		transform: translateY(calc(var(--o) * 70px)) scale(calc(1 + var(--o) * 0.08));
	}
	@media (min-width: 1024px) {
		.hero-petals {
			left: auto;
			right: calc(1.5rem + 165px);
		}
	}
	.petals span {
		position: absolute;
		left: -75px;
		bottom: 0;
		width: 150px;
		height: 400px;
		border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
		background: linear-gradient(to top, rgb(147 189 250 / 0.05), rgb(120 170 248 / 0.45));
		transform-origin: 50% 100%;
		transform: rotate(var(--a));
		filter: blur(2px);
	}
	.petals--band {
		left: 4.5rem;
		bottom: -2rem;
		opacity: 0.7;
		transform: scale(0.45) rotate(calc((var(--sc-p, 0.5) - 0.5) * 16deg));
		transform-origin: 0 100%;
	}

	.tilt-wrap {
		position: relative;
		width: 100%;
		max-width: 330px;
	}
	.report-card {
		width: 100%;
		padding: 28px;
		background: #fff;
		border-radius: 22px;
		box-shadow:
			0 30px 60px -20px rgb(30 64 175 / 0.25),
			0 2px 6px rgb(15 27 61 / 0.06);
		transform: rotate(calc(-3deg + var(--o, 0) * 4deg));
	}
	.card-float {
		transform: translateY(calc(var(--o, 0) * -56px));
	}

	/* The score counts up through a registered integer, so it needs no script */
	@property --n {
		syntax: '<integer>';
		initial-value: 0;
		inherits: false;
	}
	.count {
		--n: var(--to);
		counter-reset: n var(--n);
	}
	.count::before {
		content: counter(n) / '';
	}
	.ring-draw {
		stroke-dasharray: 100;
		stroke-dashoffset: calc(100 - var(--score));
	}

	.section-title {
		font-size: clamp(1.75rem, 1.4rem + 1.2vw, 2.25rem);
		line-height: 1.15;
		color: #0f1b3d;
	}
	.section-sub {
		margin-top: 0.375rem;
		font-size: 1.0625rem;
		color: #475569;
	}

	.icon-tile {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		border-radius: 999px;
		background: var(--tile-bg);
		color: var(--tile-fg);
	}
	.icon-tile--md {
		width: 3.25rem;
		height: 3.25rem;
		font-size: 1.5rem;
	}
	.icon-tile--lg {
		width: 3.75rem;
		height: 3.75rem;
		font-size: 1.75rem;
	}

	.get-card {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 1.25rem 1.5rem;
		border: 1px solid #e2e8f0;
		border-radius: 1rem;
		background: #fff;
		transition:
			opacity 620ms var(--sc-ease-out),
			transform 620ms var(--sc-ease-out),
			border-color 200ms ease,
			box-shadow 200ms ease;
	}
	.get-card:hover {
		border-color: #c7d6f5;
		box-shadow: 0 14px 30px -18px rgb(30 64 175 / 0.35);
	}

	.audience {
		position: relative;
		display: flex;
		gap: 1rem;
	}
	@media (min-width: 768px) {
		.audience {
			padding-inline: 1.5rem;
		}
		.audience:first-child {
			padding-left: 0;
		}
		/* Dividers draw down once the column has arrived */
		.audience + .audience::before {
			content: '';
			position: absolute;
			left: 0;
			top: 0;
			bottom: 0;
			width: 1px;
			background: #e2e8f0;
			transform-origin: top;
			transform: scaleY(0);
			transition: transform 700ms var(--sc-ease-out) 200ms;
		}
		.audience:global(.sc-in) + .audience:global(.sc-in)::before {
			transform: none;
		}
	}

	/* FAQ answers slide open where the browser supports animating to auto */
	.dx {
		interpolate-size: allow-keywords;
	}
	.faq::details-content {
		block-size: 0;
		overflow: clip;
		transition:
			block-size 320ms var(--sc-ease-out),
			content-visibility 320ms allow-discrete;
	}
	.faq[open]::details-content {
		block-size: auto;
	}
	.faq {
		transition:
			opacity 620ms var(--sc-ease-out),
			transform 620ms var(--sc-ease-out),
			border-color 200ms ease;
	}
	.faq:hover,
	.faq[open] {
		border-color: #c7d6f5;
	}

	.strip-item {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		font-size: 0.875rem;
		color: #475569;
	}
	.strip-item strong {
		display: block;
		font-size: 0.9375rem;
		color: #0f1b3d;
	}

	.cta-band {
		position: relative;
		overflow: hidden;
		display: grid;
		gap: 1.5rem;
		align-items: center;
		padding: 2rem;
		border-radius: 1.5rem;
		background: linear-gradient(90deg, #e3eeff 0%, #f1f6ff 100%);
	}
	@media (min-width: 1024px) {
		.cta-band {
			grid-template-columns: 1fr auto;
			padding: 2rem 2.5rem 2rem 9rem;
		}
	}

	.start-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		min-height: 3.5rem;
		padding: 0 2.75rem;
		border-radius: 0.6rem;
		background: #1f5fee;
		color: #fff;
		font-size: 1.125rem;
		font-weight: 500;
		box-shadow: 0 10px 24px -10px rgb(31 95 238 / 0.7);
		transition: background-color 0.2s ease;
	}
	.start-btn:hover {
		background: #1a50cc;
	}

	/* Motion. One orchestrated entrance for the hero, then reveals as each section arrives. */
	@media (prefers-reduced-motion: no-preference) {
		.enter {
			animation: enter 760ms cubic-bezier(0.23, 1, 0.32, 1) var(--d, 0ms) backwards;
		}
		@keyframes enter {
			from {
				opacity: 0;
				transform: translateY(18px);
			}
		}

		.card-enter {
			animation: card-in 1100ms cubic-bezier(0.23, 1, 0.32, 1) 180ms backwards;
		}
		@keyframes card-in {
			from {
				opacity: 0;
				transform: translateY(40px) rotate(4deg) scale(0.96);
			}
		}

		/* The petals fan open from a closed bud behind the card */
		.hero-petals span {
			animation: petal-open 1400ms cubic-bezier(0.23, 1, 0.32, 1) calc(120ms + var(--i) * 70ms)
				backwards;
		}
		@keyframes petal-open {
			from {
				opacity: 0;
				transform: rotate(0deg) scaleY(0.55);
			}
		}

		.ring-draw {
			animation: ring-draw 1500ms cubic-bezier(0.33, 1, 0.68, 1) 650ms backwards;
		}
		@keyframes ring-draw {
			from {
				stroke-dashoffset: 100;
			}
		}
		.count {
			animation: count 1500ms cubic-bezier(0.33, 1, 0.68, 1) 650ms backwards;
		}
		@keyframes count {
			from {
				--n: 0;
			}
		}
		.bar-fill {
			transform-origin: left;
			animation: bar-fill 900ms cubic-bezier(0.23, 1, 0.32, 1) calc(900ms + var(--i) * 140ms)
				backwards;
		}
		@keyframes bar-fill {
			from {
				transform: scaleX(0);
			}
		}

		/* Icon tiles pop in just after their row lands */
		.icon-tile {
			transform: scale(0.55);
			opacity: 0;
			transition:
				transform 560ms cubic-bezier(0.34, 1.56, 0.64, 1) 160ms,
				opacity 300ms ease 160ms;
		}
		:global(.sc-in) .icon-tile {
			transform: none;
			opacity: 1;
		}
		.get-card:hover .icon-tile {
			transform: scale(1.08);
			transition-delay: 0ms;
		}
	}
</style>
