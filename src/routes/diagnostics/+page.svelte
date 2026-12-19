<script lang="ts">
	import Icon from '@iconify/svelte';
	import SEO from '$lib/components/SEO.svelte';
	import { breadcrumbJsonLd, ldGraph, site } from '$lib/data/site';
	import { formatPrice, listDiagnostics } from '$lib/content/diagnostics';
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { scale } from 'svelte/transition';

	let { data } = $props();
	// The live diagnostics from Impactora, with each file's copy where there is one.
	let diagnostics = $derived(listDiagnostics(data.live));
	const filters = ['All', 'Individual', 'Leader'] as const;
	const words = 'Support for the moments that matter at work'.split(' ');

	let filter = $state<(typeof filters)[number]>('All');
	/** Counts filter clicks, so the settle below skips the first render. */
	let changes = $state(0);
	let shown = $derived(diagnostics.filter((d) => filter === 'All' || d.audience === filter));

	const ease = 'cubic-bezier(0.23, 1, 0.32, 1)';
	const still = () =>
		typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

	function play(video: HTMLVideoElement) {
		if (!still()) video.play().catch(() => {});
	}

	/** Every card left on screen drops out and rises back in, one after another, so a filter that
	 * keeps the top cards in place still reads as a change. */
	function settle(delay: number) {
		return (node: HTMLElement) => {
			if (!changes || still()) return;
			node.animate(
				[
					{ opacity: 0, transform: 'translateY(32px) scale(0.95)' },
					{ opacity: 1, transform: 'none' }
				],
				{ duration: 650, delay, easing: ease, fill: 'backwards' }
			);
		};
	}
</script>

<SEO
	title="Career and Leadership Diagnostics | IMPACTORA"
	description="Short paid diagnostics for the moments that matter at work. Answer a few questions and get a personalised report with practical next steps."
	canonical="{site.url}/diagnostics/"
	jsonLd={ldGraph([
		breadcrumbJsonLd([{ name: 'Diagnostics', path: '/diagnostics/' }]),
		{
			'@type': 'ItemList',
			itemListElement: diagnostics.map((d, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				name: `${d.title} Diagnostic`,
				url: `${site.url}/diagnostics/${d.slug}/`
			}))
		}
	])}
/>

<svelte:head>
	<link rel="preload" as="image" href="/images/diagnostics/diagnostics-hero.webp" />
</svelte:head>

<!-- Layout from slide 26: 10% outer margins, two cards wide, 5% gutter, Title → Question → Metadata → CTA -->
<div class="dx">
	<section class="dx-hero relative overflow-hidden">
		<div class="hero-art" aria-hidden="true">
			<!-- Muted loop. The clip's last second is crossfaded into its first, so the loop has no jump.
			     The poster is what paints first; nothing downloads until the page script starts it. -->
			<video
				poster="/images/diagnostics/diagnostics-hero.webp"
				width="1280"
				height="720"
				muted
				loop
				playsinline
				preload="none"
				{@attach play}
			>
				<source src="/videos/diagnostics-hero.webm" type="video/webm" />
				<source src="/videos/diagnostics-hero.mp4" type="video/mp4" />
			</video>
		</div>

		<div class="wrap hero-copy relative flex flex-col gap-5 pb-10 md:pb-14">
			<!-- Each word rises out of its own clipped line box, one after another -->
			<h1
				class="max-w-[24ch] text-[2.25rem] leading-[1.05] tracking-tight text-navy md:text-[3.5rem]"
			>
				{#each words as word, i (i)}
					<span class="word"><span style="--d: {60 + i * 55}ms">{word}</span></span>{i <
					words.length - 1
						? ' '
						: ''}
				{/each}
			</h1>

			<p class="enter enter-blur max-w-3xl text-lg text-slate-600" style="--d: 520ms">
				Short diagnostics for individuals and leaders. Answer a few questions and get a personalised
				report on what matters most and what to do next.
			</p>

			<form
				class="enter mt-2 flex flex-wrap gap-2"
				style="--d: 640ms"
				aria-label="Filter diagnostics"
			>
				{#each filters as f (f)}
					<input
						class="pill"
						type="radio"
						name="audience"
						value={f}
						aria-label={f}
						bind:group={filter}
						onchange={() => changes++}
					/>
				{/each}
			</form>
		</div>
	</section>

	<section class="wrap pb-24 md:pb-32">
		<ul class="cards">
			{#each shown as d, i (d.slug)}
				<li
					animate:flip={{ duration: still() ? 0 : 600, easing: cubicOut }}
					out:scale={{ duration: still() ? 0 : 220, start: 0.94 }}
				>
					<div class="reveal h-full">
						<a
							href="/diagnostics/{d.slug}/"
							class="dcard group"
							data-umami-event="diagnostic_card_click"
							data-umami-event-slug={d.slug}
							{@attach settle(i * 70)}
						>
							<div class="media">
								{#if d.image}
									<img
										src={d.image}
										alt=""
										width="1200"
										height="675"
										loading={i < 2 ? 'eager' : 'lazy'}
										decoding="async"
									/>
								{/if}
								<div class="media-copy">
									<span class="text-xs font-semibold tracking-wide text-white/75 uppercase">
										{d.audience === 'Leader' ? 'For leaders' : 'For individuals'}
									</span>
									<h2 class="text-2xl leading-tight text-white md:text-[1.75rem]">{d.title}</h2>
									<p class="text-[0.95rem] leading-snug text-white/90">{d.question}</p>
								</div>
							</div>

							<div class="flex flex-1 flex-col gap-5 p-6 md:p-7">
								<p class="flex-1 text-slate-600">{d.hook}</p>
								<div class="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-700">
									<span class="flex items-center gap-1.5">
										<Icon icon="ph:clock" class="text-lg text-slate-500" />{d.time}
									</span>
									{#if d.price !== null}
										<span class="flex items-center gap-1.5">
											<Icon icon="ph:tag" class="text-lg text-slate-500" />{formatPrice(d)}
										</span>
									{/if}
									<span class="cta btn btn-sm ml-auto max-sm:w-full">
										View diagnostic
										<Icon icon="ph:arrow-right" class="arrow text-base" />
									</span>
								</div>
							</div>
						</a>
					</div>
				</li>
			{/each}
		</ul>
	</section>
</div>

<style>
	/* Same look as the diagnostic pages: bold DM Sans headings, navy ink */
	.dx :global(:is(h1, h2)) {
		font-family: var(--font-body);
		font-weight: 700;
	}
	.dx :global(.text-navy) {
		color: #0f1b3d;
	}

	/* 16px gutters on a phone, 10% each side from tablet up */
	.wrap {
		width: calc(100% - 2rem);
		max-width: 1440px;
		margin-inline: auto;
	}
	@media (min-width: 768px) {
		.wrap {
			width: 80%;
		}
	}

	/* Hero video sits behind the copy and fades into the page: from the bottom on a phone,
	   where the copy sits low over it, and from the left and bottom from tablet up.
	   White overlays, not a mask: Chrome draws a 1px edge on a masked, scaled image. */
	/* On a phone the video runs behind the top of the copy, short enough that the woman
	   sits above the heading rather than behind it */
	.hero-art {
		position: absolute;
		inset: 0 0 auto;
		height: 340px;
		overflow: hidden;
	}
	.hero-art video {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 72% 40%;
	}
	.hero-art::after {
		content: '';
		position: absolute;
		inset: -1px;
		background: linear-gradient(to bottom, transparent 50%, var(--color-base-100) 96%);
	}
	.hero-copy {
		padding-top: 14.5rem;
	}
	@media (min-width: 768px) {
		.hero-art {
			inset: 0 0 0 auto;
			width: 62%;
			height: auto;
		}
		.hero-art::after {
			background:
				linear-gradient(to right, var(--color-base-100) 10%, transparent 60%),
				linear-gradient(to bottom, transparent 60%, var(--color-base-100));
		}
		.hero-copy {
			min-height: 340px;
			justify-content: center;
			padding-top: 2rem;
		}
	}

	/* Clips each heading word so it can rise into view; the padding keeps descenders */
	.word {
		display: inline-block;
		overflow: hidden;
		vertical-align: top;
		padding-bottom: 0.12em;
		margin-bottom: -0.12em;
	}
	.word > span {
		display: inline-block;
	}

	.pill {
		appearance: none;
		cursor: pointer;
		border: 1px solid #cfd5e1;
		border-radius: 999px;
		padding: 0.55rem 1.4rem;
		font-weight: 600;
		color: #0f1b3d;
		background: rgb(255 255 255 / 0.85);
		transition:
			background-color 200ms,
			color 200ms,
			border-color 200ms;
	}
	.pill::after {
		content: attr(aria-label);
	}
	.pill:hover {
		border-color: #0f1b3d;
	}
	.pill:checked {
		background: #0f1b3d;
		border-color: #0f1b3d;
		color: #fff;
	}
	.pill:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 2px;
	}

	.cards {
		/* Leaving cards are pinned in place inside the list while they fade */
		position: relative;
		display: grid;
		gap: 2rem;
	}
	/* Two wide from 1024px; below that a column is too narrow for the photo copy */
	@media (min-width: 1024px) {
		.cards {
			grid-template-columns: 1fr 1fr;
			column-gap: 5%;
			row-gap: 2.5rem;
		}
		/* Each card takes two rows of the list (photo, body) through subgrid, so the photos in a row
		   are the same height even when one title wraps to an extra line */
		.cards > li,
		.cards .reveal,
		.cards .dcard {
			display: grid;
			grid-row: span 2;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
	}

	.dcard {
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: hidden;
		border-radius: 1.25rem;
		background: #fff;
		box-shadow:
			0 1px 2px rgb(15 27 61 / 0.06),
			0 8px 28px rgb(15 27 61 / 0.08);
		transition:
			transform 400ms cubic-bezier(0.23, 1, 0.32, 1),
			box-shadow 400ms cubic-bezier(0.23, 1, 0.32, 1);
	}
	.dcard:hover {
		transform: translateY(-4px);
		box-shadow:
			0 2px 4px rgb(15 27 61 / 0.06),
			0 18px 40px rgb(15 27 61 / 0.14);
	}
	.dcard:focus-visible {
		outline: 3px solid var(--color-primary);
		outline-offset: 3px;
	}

	/* A minimum, not a height: a two-line title plus a long question needs more room */
	.media {
		position: relative;
		min-height: 220px;
		overflow: hidden;
		background: #1c2a4d;
		view-timeline: --media block;
	}
	.media img {
		position: absolute;
		inset: -12% 0;
		width: 100%;
		height: 124%;
		object-fit: cover;
		object-position: 60% 50%;
		transition: scale 700ms cubic-bezier(0.23, 1, 0.32, 1);
	}
	.dcard:hover .media img {
		scale: 1.04;
	}
	/* Navy fade under the copy on the left only, the figure on the right stays clear */
	.media::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		background: linear-gradient(
			to right,
			rgb(12 22 50 / 0.88) 0%,
			rgb(12 22 50 / 0.6) 45%,
			transparent 75%
		);
	}
	.media-copy {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		max-width: 64%;
		padding: 1.5rem 1.75rem;
	}
	@media (max-width: 480px) {
		.media-copy {
			max-width: 80%;
			padding: 1.25rem;
		}
	}

	.cta {
		background: #0f1b3d;
		border-color: #0f1b3d;
		color: #fff;
		border-radius: 999px;
		padding-inline: 1.1rem;
	}
	.cta :global(.arrow) {
		transition: translate 300ms cubic-bezier(0.23, 1, 0.32, 1);
	}
	.dcard:hover .cta :global(.arrow) {
		translate: 4px 0;
	}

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
		.enter-blur {
			animation-name: enter-blur;
		}
		@keyframes enter-blur {
			from {
				opacity: 0;
				filter: blur(10px);
				transform: translateY(12px);
			}
		}
		.word > span {
			animation: word-up 900ms cubic-bezier(0.23, 1, 0.32, 1) var(--d) backwards;
		}
		@keyframes word-up {
			from {
				opacity: 0;
				transform: translateY(105%) rotate(3deg);
			}
		}

		/* Scroll-linked where the browser supports it; a still page everywhere else */
		@supports (animation-timeline: view()) {
			/* The hero photo drifts slower than the page and the copy lifts away */
			.hero-art video {
				animation: hero-drift linear both;
				animation-timeline: scroll(root);
				animation-range: 0 90vh;
			}
			@keyframes hero-drift {
				to {
					transform: translateY(18%) scale(1.08);
				}
			}
			.hero-copy {
				animation: hero-lift linear both;
				animation-timeline: scroll(root);
				animation-range: 0 70vh;
			}
			@keyframes hero-lift {
				to {
					transform: translateY(-60px);
					opacity: 0.2;
				}
			}

			/* Cards rise into place as they enter; the right column trails the left */
			.reveal {
				animation: card-rise linear both;
				animation-timeline: view();
				animation-range: entry 0% entry 70%;
			}
			/* One column: every other card rises a little later. Not in two columns, where it left the
			   right card lower than the left one while the row was still coming into view */
			@media (max-width: 1023px) {
				li:nth-child(even) > .reveal {
					animation-range: entry 15% entry 90%;
				}
			}
			@keyframes card-rise {
				from {
					opacity: 0;
					transform: translateY(70px) scale(0.97);
				}
			}

			/* A card's label, title and question slide in after the card, one line after another */
			.media-copy > * {
				animation: copy-in linear both;
				animation-timeline: view();
				animation-range: entry 0% cover 10%;
			}
			.media-copy > :nth-child(2) {
				animation-range: entry 20% cover 14%;
			}
			.media-copy > :nth-child(3) {
				animation-range: entry 40% cover 18%;
			}
			@keyframes copy-in {
				from {
					opacity: 0;
					transform: translateX(-24px);
					filter: blur(4px);
				}
			}

			/* Each photo moves against its card, the parallax that gives the grid depth */
			.media img {
				animation: media-drift linear both;
				animation-timeline: --media;
			}
			@keyframes media-drift {
				from {
					transform: translateY(-9%);
				}
				to {
					transform: translateY(9%);
				}
			}
		}
	}
</style>
