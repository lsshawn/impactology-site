<script lang="ts">
	import Icon from '@iconify/svelte';
	import SEO from '$lib/components/SEO.svelte';
	import { site } from '$lib/data/site';
	import { bands, bandOf, type Band } from '$lib/content/sample-report';

	let { data } = $props();
	let r = $derived(data.report);

	// Lowest score first, as the prompt asks
	let ordered = $derived([...r.categories].sort((a, b) => a.score - b.score));
	let byBand = $derived(
		bands.map((b) => ({ ...b, items: ordered.filter((c) => bandOf(c.score) === b.id) }))
	);
	let highToLow = $derived([...r.categories].sort((a, b) => b.score - a.score));
	let strengths = $derived(highToLow.filter((c) => c.score >= 3));
	let growth = $derived(ordered.filter((c) => c.score < 3));

	let miraUrl = $derived(`${site.webAppUrl}/chat?ask=${encodeURIComponent(r.miraPrompt)}`);

	const bandLabel = (b: Band) => bands.find((x) => x.id === b)!.label;
	const pct = (score: number) => `${(score / 4) * 100}%`;
	// Distance from the 2.5 midpoint, as a share of the 1.5 maximum
	const lean = (score: number) => `${(Math.abs(score - 2.5) / 1.5) * 100}%`;

	const toc = [
		{ id: 'overview', label: 'Purpose and overview' },
		{ id: 'how-to-use', label: 'How to use this report' },
		{ id: 'reading', label: 'Reading your scores' },
		{ id: 'results', label: 'Results and recommendations' },
		{ id: 'priority', label: 'Priority development areas' },
		{ id: 'building', label: 'Building areas' },
		{ id: 'strength', label: 'Relative strengths' },
		{ id: 'summary', label: 'Summary and next steps' }
	];
</script>

<SEO
	title="Sample report: {r.goal}"
	description="A sample Impactora diagnostic report for {r.goal}."
	canonical="{site.url}/diagnostics/{r.slug}/report/"
	noindex
/>

<div class="report bg-base-200">
	<div class="mx-auto max-w-[1140px] px-4 py-8 md:py-12">
		<!-- Cover -->
		<header
			class="cover section grid gap-8 overflow-hidden rounded-box bg-base-100 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
		>
			<div class="flex flex-col justify-center gap-6 p-6 md:p-10">
				<h1 class="head text-5xl leading-none md:text-6xl">{r.goal}</h1>
				<dl class="grid grid-cols-2 gap-4 text-sm">
					<div>
						<dt class="text-base-content/60">Prepared for</dt>
						<dd class="font-semibold">{r.participant}</dd>
					</div>
					<div>
						<dt class="text-base-content/60">Date taken</dt>
						<dd class="font-semibold">{r.date}</dd>
					</div>
					<div class="col-span-2">
						<dt class="text-base-content/60">Impactora profile</dt>
						<dd class="font-semibold">{r.persona.name}</dd>
					</div>
				</dl>
				<p class="no-print text-sm text-base-content/60">
					Sample report: the person, scores and statements are made up.
				</p>
				<div class="no-print flex flex-wrap gap-2">
					<button class="btn btn-primary" onclick={() => window.print()}>
						<Icon icon="ph:download-simple-bold" aria-hidden="true" />
						Download PDF
					</button>
					<a class="btn btn-ghost" href={miraUrl}>Plan with Mira</a>
				</div>
			</div>
			<img
				src="/images/diagnostics/{r.slug}.webp"
				alt=""
				class="h-64 w-full object-cover md:h-full"
				width="800"
				height="600"
			/>
		</header>

		<div class="mt-8 grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
			<!-- Table of contents -->
			<nav class="toc lg:sticky lg:top-24 lg:self-start" aria-label="Report sections">
				<h2 class="mb-2 text-sm font-semibold">Contents</h2>
				<ol class="flex flex-col gap-1 text-sm">
					{#each toc as t, i}
						<li>
							<a class="toc-link flex gap-2 rounded-field px-3 py-2" href="#{t.id}">
								<span class="tabular-nums text-base-content/50">{i + 1}</span>
								{t.label}
							</a>
						</li>
					{/each}
				</ol>
			</nav>

			<main class="flex min-w-0 flex-col gap-8">
				<!-- Purpose and overview -->
				<section id="overview" class="section card bg-base-100">
					<div class="card-body gap-6 md:p-10">
						<h2 class="head text-4xl">Purpose and overview</h2>
						<div class="grid gap-6 md:grid-cols-2">
							<div class="flex flex-col gap-3">
								<h3 class="text-lg font-semibold">Overview</h3>
								{#each r.overview as p}<p>{p}</p>{/each}
							</div>
							<div class="flex flex-col gap-3">
								<h3 class="text-lg font-semibold">Purpose</h3>
								{#each r.purpose as p}<p>{p}</p>{/each}
							</div>
						</div>
						<div class="grid gap-4 sm:grid-cols-2">
							{#each r.keyMessages as m}
								<div class="keep rounded-[1rem] bg-primary/10 p-5">
									<h3 class="font-semibold">{m.title}</h3>
									<p class="mt-1 text-sm text-base-content/80">{m.text}</p>
								</div>
							{/each}
						</div>
					</div>
				</section>

				<!-- How to use -->
				<section id="how-to-use" class="section card bg-base-100">
					<div class="card-body gap-6 md:p-10">
						<h2 class="head text-4xl">How to use this report</h2>
						<ol class="grid gap-6 md:grid-cols-3">
							{#each r.howToUse as s, i}
								<li class="keep flex flex-col gap-2">
									<span class="step-num">{i + 1}</span>
									<h3 class="font-semibold">{s.title}</h3>
									<p class="text-sm text-base-content/80">{s.text}</p>
								</li>
							{/each}
						</ol>
					</div>
				</section>

				<!-- Reading your scores -->
				<section id="reading" class="section card bg-base-100">
					<div class="card-body gap-6 md:p-10">
						<h2 class="head text-4xl">Reading your scores</h2>
						<div
							class="keep"
							role="img"
							aria-label="Scale: 1.0 to 1.9 priority development area, 2.0 to 2.9 building area, 3.0 to 4.0 relative strength"
						>
							<div class="scale grid grid-cols-3 gap-1 overflow-hidden rounded-field">
								{#each bands as b}
									<div class="band-{b.id} px-4 py-3">
										<p class="font-semibold tabular-nums">{b.range}</p>
										<p class="text-sm">{b.label}</p>
									</div>
								{/each}
							</div>
						</div>
						<div class="grid gap-6 md:grid-cols-3">
							<div class="flex flex-col gap-2">
								<Icon icon="ph:gauge-bold" class="text-2xl text-primary" aria-hidden="true" />
								<h3 class="font-semibold">Your score</h3>
								<p class="text-sm text-base-content/80">
									Each category shows your average score out of 4 and its rating label, so you can
									see at a glance where you stand.
								</p>
							</div>
							<div class="flex flex-col gap-2">
								<Icon icon="ph:quotes-bold" class="text-2xl text-primary" aria-hidden="true" />
								<h3 class="font-semibold">Your summary statement</h3>
								<p class="text-sm text-base-content/80">
									What your score means for your profile, drawing on research and on the strengths
									you bring.
								</p>
							</div>
							<div class="flex flex-col gap-2">
								<Icon icon="ph:list-checks-bold" class="text-2xl text-primary" aria-hidden="true" />
								<h3 class="font-semibold">Your actions</h3>
								<p class="text-sm text-base-content/80">
									Two practical actions to start with and one stretch action, each with why it
									matters and what success looks like.
								</p>
							</div>
						</div>
						<p class="text-sm text-base-content/70">
							Recommendations run from priority development areas to relative strengths, with more
							actions where they matter most. These results are a snapshot of today: come back to
							them as you work through your actions, and compare them with your next set of results.
						</p>
					</div>
				</section>

				<!-- Results and recommendations -->
				<section id="results" class="section card bg-base-100">
					<div class="card-body gap-8 md:p-10">
						<h2 class="head text-4xl">Results and recommendations</h2>
						<div class="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
							<div class="flex flex-col gap-3">
								<h3 class="text-lg font-semibold">What stands out</h3>
								<p>{r.standsOut}</p>
								<h3 class="mt-3 text-lg font-semibold">What these results mean for you</h3>
								<p>{r.meansForMe}</p>
							</div>
							<div class="keep h-fit rounded-[1rem] bg-warning/15 p-5">
								<h3 class="font-semibold">Your development priorities</h3>
								<ol class="mt-3 flex flex-col gap-2">
									{#each r.priorities as p, i}
										<li class="flex gap-3"><span class="step-num step-num-sm">{i + 1}</span>{p}</li>
									{/each}
								</ol>
							</div>
						</div>

						<div class="keep flex flex-col gap-3">
							<h3 class="text-lg font-semibold">Your scores at a glance</h3>
							<ul class="flex flex-col gap-3">
								{#each highToLow as c}
									{@const b = bandOf(c.score)}
									<li
										class="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[16rem_minmax(0,1fr)_3rem]"
									>
										<span class="text-sm">{c.name}</span>
										<span class="bar-track" aria-hidden="true"
											><span class="bar band-{b}" style="width: {pct(c.score)}"></span></span
										>
										<span class="text-right font-semibold tabular-nums">{c.score.toFixed(1)}</span>
									</li>
								{/each}
							</ul>
							<p class="flex flex-wrap gap-4 text-sm text-base-content/70">
								{#each bands as b}<span class="flex items-center gap-2"
										><span class="swatch band-{b.id}"></span>{b.label}</span
									>{/each}
							</p>
						</div>
					</div>
				</section>

				<!-- One section per band, lowest scores first -->
				{#each byBand as group}
					<section id={group.id} class="section card bg-base-100">
						<div class="card-body gap-8 md:p-10">
							<div class="flex flex-col gap-1">
								<p class="text-sm text-base-content/60 tabular-nums">Average {group.range}</p>
								<h2 class="head text-4xl">{group.label}s</h2>
							</div>
							{#each group.items as c}
								<article class="flex flex-col gap-4">
									<div
										class="flex flex-wrap items-baseline justify-between gap-2 border-b border-base-300 pb-3"
									>
										<h3 class="text-2xl font-semibold">{c.name}</h3>
										<span class="score-chip band-{group.id} tabular-nums"
											>{c.score.toFixed(1)} / 4</span
										>
									</div>
									<p class="max-w-[68ch]">{c.summary}</p>

									{#if group.id === 'strength'}
										{@const a = c.actions[0]}
										<div class="keep rounded-[1rem] bg-base-200 p-5">
											<h4 class="font-semibold">Recommended action: {a.title}</h4>
											<p class="mt-1 text-sm">{a.description}</p>
											<p class="mt-2 text-sm text-base-content/70">
												<span class="font-semibold text-base-content">Why it matters:</span>
												{a.why}
											</p>
										</div>
									{:else}
										<div class="keep overflow-x-auto">
											<table class="table actions-table">
												<thead>
													<tr><th>Action</th><th>What to do</th><th>Why it matters</th></tr>
												</thead>
												<tbody>
													{#each c.actions as a}
														<tr>
															<td class="font-semibold">
																{a.title}
																{#if a.stretch}<span class="badge badge-sm badge-soft ml-1"
																		>Stretch</span
																	>{/if}
															</td>
															<td>{a.description}</td>
															<td class="text-base-content/80">{a.why}</td>
														</tr>
													{/each}
												</tbody>
											</table>
										</div>
										<div class="keep rounded-[1rem] bg-primary/10 p-5">
											<h4 class="font-semibold">What success looks like</h4>
											<p class="mt-1 text-sm">{c.success}</p>
										</div>
									{/if}
								</article>
							{/each}
						</div>
					</section>
				{/each}

				<!-- Summary and conclusions -->
				<section id="summary" class="section card bg-base-100">
					<div class="card-body gap-8 md:p-10">
						<h2 class="head text-4xl">Summary and next steps</h2>
						<p class="max-w-[68ch]">
							These results are your view of how you work today, not a verdict. Pick two or three
							actions, give them dates and talk them through with someone you trust. Your strengths
							in prioritising and clarifying roles mean the work you choose is usually the right
							work. The gains now are in protecting your focus and your energy while you do it.
						</p>

						<div class="keep flex flex-col gap-3">
							<h3 class="text-lg font-semibold">Strengths and development themes</h3>
							<div
								class="diverge"
								role="img"
								aria-label="Development areas to the left of the midpoint, strengths to the right"
							>
								<div class="diverge-row text-sm text-base-content/60">
									<span class="diverge-label max-md:hidden"></span>
									<span class="pr-2 text-right">Develop</span>
									<span class="pl-2">Strength</span>
								</div>
								{#each highToLow as c}
									<div class="diverge-row">
										<span class="diverge-label text-sm">{c.name}</span>
										<span class="diverge-left">
											{#if c.score < 2.5}<span
													class="bar band-{bandOf(c.score)}"
													style="width: {lean(c.score)}"
												></span>{/if}
										</span>
										<span class="diverge-right">
											{#if c.score >= 2.5}<span
													class="bar band-{bandOf(c.score)}"
													style="width: {lean(c.score)}"
												></span>{/if}
										</span>
									</div>
								{/each}
							</div>
							<div class="grid gap-4 text-sm sm:grid-cols-2">
								<p>
									<span class="font-semibold">Top strengths:</span>
									{strengths.map((c) => c.name).join(', ')}
								</p>
								<p>
									<span class="font-semibold">Top development areas:</span>
									{growth
										.slice(0, 3)
										.map((c) => c.name)
										.join(', ')}
								</p>
							</div>
						</div>

						<div class="keep rounded-[1rem] bg-neutral p-6 text-neutral-content md:p-8">
							<h3 class="text-xl font-semibold">What to do next</h3>
							<ol class="mt-4 flex flex-col gap-3">
								{#each r.nextSteps as s, i}
									<li class="flex gap-3"><span class="step-num step-num-sm">{i + 1}</span>{s}</li>
								{/each}
							</ol>
							<a class="btn mt-6" href={miraUrl}>
								<Icon icon="ph:chat-circle-dots-bold" aria-hidden="true" />
								Build my plan with Mira
							</a>
						</div>

						<p class="disclaimer text-xs italic text-base-content/60">{r.disclaimer}</p>
					</div>
				</section>
			</main>
		</div>
	</div>
</div>

<style>
	.head {
		overflow-wrap: break-word;
		min-width: 0;
	}
	.toc-link:hover {
		background: var(--color-base-100);
	}
	.toc-link:focus-visible {
		outline: 2px solid var(--link);
		outline-offset: 2px;
	}

	.step-num {
		display: inline-grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		flex: none;
		border-radius: 9999px;
		background: var(--color-primary);
		color: var(--ink);
		font-weight: 700;
	}
	.step-num-sm {
		width: 1.75rem;
		height: 1.75rem;
		font-size: 0.875rem;
	}

	/* Band colours mean one thing everywhere: yellow to develop, light blue building, cyan strength */
	.band-priority {
		background: var(--color-warning);
		color: var(--color-warning-content);
	}
	.band-building {
		background: var(--color-accent);
		color: var(--color-accent-content);
	}
	.band-strength {
		background: var(--color-primary);
		color: var(--ink);
	}

	.bar-track {
		display: block;
		height: 0.75rem;
		border-radius: 9999px;
		background: var(--color-base-200);
		overflow: hidden;
	}
	.bar {
		display: block;
		height: 0.75rem;
		border-radius: 9999px;
	}
	.swatch {
		display: inline-block;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 9999px;
	}
	.score-chip {
		border-radius: 9999px;
		padding: 0.25rem 0.75rem;
		font-weight: 700;
		font-size: 0.875rem;
	}

	.actions-table th {
		font-weight: 600;
		color: var(--color-base-content);
	}
	.actions-table td {
		vertical-align: top;
		min-width: 12rem;
	}

	.diverge {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.diverge-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		row-gap: 0.25rem;
		align-items: center;
	}
	.diverge-label {
		grid-column: 1 / -1;
	}
	.diverge-left {
		display: flex;
		justify-content: flex-end;
		border-right: 2px solid var(--color-base-300);
		padding-right: 2px;
	}
	.diverge-right {
		display: flex;
		padding-left: 2px;
	}
	@media (min-width: 768px) {
		.diverge-row {
			grid-template-columns: 16rem minmax(0, 1fr) minmax(0, 1fr);
		}
		.diverge-label {
			grid-column: auto;
		}
	}

	/* PDF: one section per page, no split tables, no screen chrome */
	@media print {
		:global(header.sticky),
		:global(footer),
		:global(nav:not(.toc)),
		.no-print,
		.toc {
			display: none !important;
		}
		.report {
			background: none;
		}
		.section {
			break-before: page;
			box-shadow: none;
		}
		.cover {
			break-before: auto;
		}
		.keep,
		.disclaimer,
		.actions-table tr {
			break-inside: avoid;
		}
		/* Each development category starts its own page so a heading is never left at the bottom */
		#priority article + article,
		#building article + article {
			break-before: page;
		}
		.band-priority,
		.band-building,
		.band-strength,
		.step-num {
			print-color-adjust: exact;
			-webkit-print-color-adjust: exact;
		}
	}
</style>
