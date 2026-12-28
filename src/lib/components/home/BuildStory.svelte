<!--
	Home hero + "From drawing board to door key" process timeline, sharing one sticky stage.
	Scrolling through the Sanity-managed process steps scrubs a photoreal construction film of a
	villa (static/hero, 1080p; timeline in $lib/hero-film): wireframe design → marked-out plot →
	frame → brick walls → finishes → dusk, lights on → the family walks in.

	Progressive layers:
	  1. SSR / no-JS          → hero + steps in normal flow over the film's first frame
	  2. Reduced motion /
	     data saver           → a still from the film per step, cross-faded (no scrubbing)
	  3. Default              → a light preview of the film loads first and follows the scroll from
	                            the first wheel turn, HD sharpens it as it settles ($lib/film-player);
	                            a part still on its way shows its stage still
	Landscape screens show the film full-bleed. The villa fills the middle of the frame, so on
	desktop (`wide:`) the copy keeps to the sky and the lawn: the headline is centred at the top,
	the CTAs and each step's caption sit along the bottom, and the stage rail runs across the top.
	Portrait phones show the film letterboxed at the top of the screen, above the docked step card.
-->
<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import { onMount } from 'svelte';
	import type { HomePage } from '$lib/types';
	import { cx } from '$lib/utils';
	import {
		FILM,
		SEGMENTS,
		type Anchor,
		filmTimeAt,
		previewSrc,
		scrollAnchors,
		stepWindows,
		stillAt
	} from '$lib/hero-film';
	import { createFilmPlayer } from '$lib/film-player';
	import { prefersReducedMotion, reveal } from '$lib/motion/actions';
	import CtaButton from '$lib/components/ui/CtaButton.svelte';
	import SplitText from '$lib/components/ui/SplitText.svelte';
	import Img from '$lib/components/ui/Img.svelte';

	let { hero, process }: { hero: HomePage['hero']; process: HomePage['process'] } = $props();

	const steps = $derived(process?.steps ?? []);
	// "scene" is the stored value for the construction film (it used to be a 3D scene).
	const mode = $derived(hero?.mediaMode ?? 'scene');

	const windows = $derived(stepWindows(steps.map((s) => s.stage)));
	/** Each step is as tall as its part of the film is long, so the film runs at an even pace. */
	const seconds = (i: number) => (windows[i] ? windows[i][1] - windows[i][0] : 4).toFixed(2);

	let section: HTMLElement | undefined = $state();
	let heroEl: HTMLElement | undefined = $state();
	let previewVideos: HTMLVideoElement[] = $state([]);
	let hdVideos: HTMLVideoElement[] = $state([]);
	let posterEl: HTMLImageElement | undefined = $state();
	let introEl: HTMLDivElement | undefined = $state();
	let cueEl: HTMLAnchorElement | undefined = $state();
	let stepEls: HTMLElement[] = $state([]);
	let active = $state(-1);
	/** Set when the film is skipped (reduced motion, data saver). */
	let stillMode = $state(false);
	/** Still for the active step: the whole story in still mode, and the stand-in while the
	 *  part of the film the visitor has scrolled to is still downloading. */
	let still = $state<string>(FILM.poster);
	/** The part of the film the scroll position needs has not downloaded yet. */
	let waiting = $state(false);
	/** A film frame is on screen, so the poster can go. */
	let playing = $state(false);
	const showStill = $derived(stillMode || (waiting && active >= 0));
	/** The still on screen has loaded. Until then the frame underneath stays visible, so the
	 *  stage is never blank while a still downloads. */
	let stillLoaded = $state(false);
	const stillCovers = $derived(showStill && stillLoaded);
	/** Desktop: the "Our process" heading is over the villa, so the picture behind it dims. */
	let dimmed = $state(false);

	// Every media mode needs this, so it stays apart from the film's own setup below. The bottom of
	// the screen is left out: the gradient there already carries the copy as it scrolls in.
	onMount(() => {
		if (!introEl) return;
		const io = new IntersectionObserver(([entry]) => (dimmed = entry.isIntersecting), {
			rootMargin: '-20% 0px -15% 0px'
		});
		io.observe(introEl);
		return () => io.disconnect();
	});

	onMount(() => {
		if (!section || !heroEl || mode !== 'scene') return;
		const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
			.connection;
		stillMode = prefersReducedMotion() || !!connection?.saveData;
		// Matches the CSS breakpoint where the film switches from letterboxed to full-bleed.
		const landscape = window.matchMedia('(min-aspect-ratio: 5/4)');
		// The `wide:` variant: step captions dock along the bottom, below the villa.
		const wide = window.matchMedia('(min-width: 64rem) and (min-aspect-ratio: 5/4)');

		/* Layout is read once per resize, never while scrolling, so the scroll stays smooth. */
		let anchors: Anchor[] = [[0, 0]];
		let stepStarts: number[] = [];
		let heroHeight = 1;
		let storyTop = 0;
		const layout = () => {
			const y = window.scrollY;
			const vh = window.innerHeight;
			const r = section!.getBoundingClientRect();
			storyTop = r.top + y;
			heroHeight = heroEl!.offsetHeight;
			// A step becomes active when its top passes just below the middle of the screen.
			stepStarts = stepEls.map((el) => el.getBoundingClientRect().top + y - vh * 0.55);
			anchors = scrollAnchors({
				top: storyTop,
				end: storyTop + (steps.length ? r.height - vh : heroHeight),
				steps: stepStarts,
				windows
			});
		};
		const relayout = () => {
			layout();
			update();
		};

		let raf = 0;
		const update = () => {
			raf = 0;
			const y = window.scrollY;
			const index = stepStarts.findLastIndex((start) => y >= start);
			if (index !== active) {
				active = index;
				// Show where the step ends up rather than a mid-transition frame.
				const next = index < 0 ? FILM.poster : stillAt(windows[index][1]);
				if (next !== still) {
					still = next;
					stillLoaded = false;
				}
			}
			if (cueEl) cueEl.style.opacity = String(1 - Math.min(1, ((y - storyTop) / heroHeight) * 2.4));
			if (!landscape.matches)
				fadeAbove(posterEl?.getBoundingClientRect().bottom ?? 0, [
					...(introEl?.children ?? []),
					...cards()
				]);
			else if (wide.matches) {
				fadeAbove(window.innerHeight * 0.45, cards());
				fadeAbove(window.innerHeight * 0.2, [...(introEl?.children ?? [])]);
			}
			player?.seek(filmTimeAt(y, anchors));
		};
		const schedule = () => {
			raf ||= requestAnimationFrame(update);
		};

		const cards = () => stepEls.map((el) => el.firstElementChild);
		// Keeps the building clear. Portrait: the film is letterboxed at the top, so the intro lines
		// and step cards fade out as they scroll up into it. Desktop landscape: a step's caption
		// fades as it leaves the bottom dock and rises over the villa, and the intro as it nears the
		// stage rail. Inline opacity is only set
		// while fading, so it never overrides the scroll-reveal animation.
		const fadeAbove = (line: number, els: (Element | null)[]) => {
			for (const el of els as (HTMLElement | null)[]) {
				if (!el) continue;
				const fade = Math.max(0, (el.getBoundingClientRect().top - line + 24) / 96);
				el.style.opacity = fade < 1 ? String(fade) : '';
			}
		};
		const clearFades = () => {
			for (const el of [...(introEl?.children ?? []), ...cards()])
				(el as HTMLElement | null)?.style.removeProperty('opacity');
			update();
		};

		layout();
		const player = stillMode
			? undefined
			: createFilmPlayer({
					preview: previewVideos,
					hd: hdVideos,
					start: filmTimeAt(window.scrollY, anchors),
					onwaiting: (w) => {
						waiting = w;
						if (!w) playing = true;
					}
				});
		if (player) waiting = true;
		update();

		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', relayout, { passive: true });
		landscape.addEventListener('change', clearFades);
		wide.addEventListener('change', clearFades);
		// Web fonts and late content change the height of the story after the first layout.
		const ro = new ResizeObserver(relayout);
		ro.observe(section);
		const io = new IntersectionObserver(([entry]) => player?.setVisible(entry.isIntersecting));
		io.observe(section);

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', relayout);
			landscape.removeEventListener('change', clearFades);
			wide.removeEventListener('change', clearFades);
			player?.destroy();
		};
	});
</script>

<svelte:head>
	{#if mode === 'scene'}
		<!-- Start the first part of the film before the scripts run. -->
		<link
			rel="preload"
			as="fetch"
			href={previewSrc(0)}
			crossorigin="anonymous"
			media="(prefers-reduced-motion: no-preference)"
		/>
	{/if}
</svelte:head>

<section
	bind:this={section}
	class="on-dark relative bg-ink-900 text-limestone-50"
	aria-label="Introduction and construction process"
>
	<!-- Sticky stage: construction film / image / video, with HUD overlays. The absolute track
	     bounds the sticky element to this section, so the stage ends exactly where the section
	     ends instead of overhanging (and covering) the next section. -->
	<div class="pointer-events-none absolute inset-0" aria-hidden="true">
		<div class="sticky top-0 h-svh overflow-hidden">
			{#if mode === 'image' && hero?.image}
				<Img
					image={hero.image}
					priority
					sizes="100vw"
					class="absolute inset-0 h-full w-full opacity-70"
				/>
			{:else if mode === 'video' && hero?.videoUrl}
				<video
					class="absolute inset-0 h-full w-full object-cover opacity-60"
					src={hero.videoUrl}
					autoplay
					muted
					loop
					playsinline
					preload="metadata"
				></video>
			{:else}
				<div class="blueprint-grid absolute inset-0"></div>
				<!-- First frame: the LCP image, and what no-JS visitors see. -->
				<!-- Hidden once the film (or a still) is showing: on portrait screens the frames'
				     faded lower edge is translucent, so the poster would ghost through it. -->
				<img
					bind:this={posterEl}
					src={FILM.poster}
					alt=""
					width={FILM.width}
					height={FILM.height}
					fetchpriority="high"
					decoding="async"
					class={cx('film-frame', (playing || stillCovers) && 'opacity-0')}
				/>
				{#if !stillMode}
					<!-- Two stacked copies of the film, one element per segment; the player shows one
					     segment of each. Hidden under a still, since on portrait screens a frame's
					     faded edge would let it ghost through. -->
					<div class={cx('absolute inset-0', stillCovers && 'opacity-0')}>
						{#snippet segments(videos: HTMLVideoElement[])}
							{#each SEGMENTS as segment, i (segment.start)}
								<video
									bind:this={videos[i]}
									class="film-frame opacity-0"
									muted
									playsinline
									preload="none"
									disablepictureinpicture
									disableremoteplayback
									tabindex="-1"
								></video>
							{/each}
						{/snippet}
						{@render segments(previewVideos)}
						{@render segments(hdVideos)}
					</div>
				{/if}
				<!-- Stills: the whole story for reduced motion / data saver, and the stand-in for any
				     part of the film that is still downloading. -->
				{#if showStill}
					{#key still}
						<img
							src={still}
							alt=""
							width={FILM.width}
							height={FILM.height}
							decoding="async"
							class="film-frame film-still"
							onload={() => (stillLoaded = true)}
						/>
					{/key}
				{/if}
			{/if}
			<!-- Desktop: one even tint while the "Our process" heading crosses the villa. -->
			<div
				class={cx(
					'absolute inset-0 hidden bg-ink-900/65 transition-opacity duration-700 wide:block',
					!dimmed && 'opacity-0'
				)}
			></div>
			<!-- legibility gradients: under the copy along the bottom (the lawn on desktop, where the
			     step captions dock) and under the header, leaving the villa in the middle untouched -->
			<div
				class="absolute inset-0 bg-linear-to-t from-ink-900 via-ink-900/35 to-transparent wide:from-ink-900/90 wide:via-ink-900/10 wide:via-25% wide:to-45%"
			></div>
			<div
				class="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-ink-900/80 to-transparent"
			></div>

			<!-- HUD: drawing-sheet title block -->
			<div
				class="absolute top-[calc(var(--spacing-header)+1.25rem)] right-gutter hidden text-right text-label text-limestone-300 uppercase md:block"
			>
				<p>Drawing SA—01 · Scale 1:500</p>
				{#if hero?.coordinatesLabel}<p class="mt-1 text-limestone-400">
						{hero.coordinatesLabel}
					</p>{/if}
			</div>

			{#if waiting && !stillMode && mode === 'scene'}
				<p
					class="film-loading absolute top-[calc(var(--spacing-header)+1.25rem)] left-gutter inline-flex items-center gap-2 rounded-pill bg-ink-900/80 px-3 py-1.5 text-label text-limestone-200 uppercase"
				>
					<span class="size-1.5 animate-pulse rounded-full bg-copper-400"></span>
					Loading the film
				</p>
			{/if}

			<!-- Stage rail (desktop): a small pill across the sky, above the villa, with a tick per
			     step and the active step's name. Shown once the steps begin, so it never crowds the
			     headline. -->
			{#if steps.length}
				<div
					class={cx(
						'absolute top-[calc(var(--spacing-header)+1.25rem)] left-1/2 hidden -translate-x-1/2 items-center gap-4 rounded-pill bg-ink-900/65 py-2.5 pr-5 pl-4 text-label uppercase transition-opacity duration-700 wide:flex',
						active < 0 && 'opacity-0'
					)}
				>
					<ol class="flex items-center gap-1.5">
						{#each steps as step, i (step._key)}
							<li
								class={cx(
									'h-0.5 rounded-full transition-all duration-700 ease-out-expo',
									i === active
										? 'w-10 bg-copper-400'
										: i < active
											? 'w-5 bg-copper-300/70'
											: 'w-5 bg-limestone-100/35'
								)}
							></li>
						{/each}
					</ol>
					{#if steps[active]}
						<p class="whitespace-nowrap text-limestone-100">
							<span class="text-copper-300">{String(active + 1).padStart(2, '0')}</span>
							{steps[active].title}
						</p>
					{/if}
				</div>
			{/if}
		</div>
	</div>

	<div class="relative z-10">
		<!-- Hero -->
		<!-- Desktop: a scrim under the headline, where it sits over the bright sky. It belongs to
		     the hero, so it scrolls away with it and the sky clears for the build. -->
		<div
			class="pointer-events-none absolute inset-x-0 top-0 hidden h-[70svh] bg-linear-to-b from-ink-900/80 via-ink-900/40 via-45% to-transparent wide:block"
			aria-hidden="true"
		></div>
		<!-- Sized to the window height as well as its width, so the headline, intro and CTAs
		     always fit in the first screen, even in short laptop windows. Desktop: the copy is
		     centred over the sky and the CTAs along the bottom, leaving the villa between them. -->
		<header
			bind:this={heroEl}
			class="container-page relative flex min-h-svh flex-col justify-end pt-[calc(var(--spacing-header)+4svh)] pb-[clamp(1.5rem,6svh,6rem)] wide:items-center wide:justify-between wide:pt-[calc(var(--spacing-header)+4.5svh)] wide:pb-[clamp(1.25rem,4svh,3rem)] wide:text-center"
		>
			<div class="max-w-3xl lg:max-w-[44vw] wide:max-w-5xl">
				{#if hero?.eyebrow}<p class="sheet-label mb-[clamp(0.75rem,3svh,2rem)]" use:reveal>
						{hero.eyebrow}
					</p>{/if}
				<SplitText
					as="h1"
					text={hero?.headline ?? 'Spacecraft Associates'}
					class="text-[length:min(var(--text-display-2xl),9svh)] leading-[0.92] font-medium tracking-[-0.04em] text-balance wide:text-[length:min(var(--text-display-xl),7.5svh)] [&_.split-word:nth-last-child(-n+2)]:italic"
				/>
				{#if hero?.intro}
					<p
						class="mt-[clamp(0.75rem,3svh,2rem)] max-w-xl text-lede text-limestone-200 wide:mx-auto wide:max-w-3xl"
						use:reveal={{ delay: 350 }}
					>
						{hero.intro}
					</p>
				{/if}
			</div>
			<div class="wide:flex wide:flex-col wide:items-center">
				<div
					class="mt-[clamp(1rem,4svh,2.5rem)] flex flex-wrap gap-3 wide:mt-0 wide:justify-center"
					use:reveal={{ delay: 500 }}
				>
					<CtaButton cta={hero?.primaryCta} size="lg" variant="primary" />
					<CtaButton cta={hero?.secondaryCta} size="lg" variant="outline-light" />
				</div>
				<a
					bind:this={cueEl}
					href="#process"
					class="mt-[clamp(1.25rem,6svh,4rem)] inline-flex items-center gap-3 self-start text-label text-limestone-300 uppercase wide:mt-[clamp(1rem,3svh,2rem)] wide:self-center [@media(max-height:640px)]:hidden"
				>
					<span
						class="relative grid size-10 place-items-center overflow-hidden rounded-full border border-limestone-100/30"
					>
						<ArrowDown size={14} class="scroll-cue" aria-hidden="true" />
					</span>
					Scroll to build
				</a>
			</div>
		</header>

		<!-- Process timeline -->
		{#if steps.length}
			<div id="process" class="container-page pt-section-sm pb-[30svh]">
				<!-- Desktop: centred over the wireframe villa, which dims evenly behind it
				     (without scripts nothing can dim it, so the copy carries its own tint). -->
				<div
					class="max-w-xl wide:mx-auto wide:max-w-4xl wide:px-20 wide:py-14 wide:text-center wide:noscript:bg-ink-900/65"
					bind:this={introEl}
				>
					<p class="sheet-label wide:text-limestone-100" use:reveal>Our process</p>
					{#if process?.heading}
						<SplitText text={process.heading} class="mt-6 text-display-lg font-medium" />
					{/if}
					{#if process?.intro}<p
							class="mt-6 text-lede text-limestone-300 wide:text-limestone-100"
							use:reveal
						>
							{process.intro}
						</p>{/if}
				</div>
				<ol class="mt-[8svh] flex flex-col">
					{#each steps as step, i (step._key)}
						<li
							bind:this={stepEls[i]}
							id="stage-{i + 1}"
							class="story-step flex items-end pb-[42svh] lg:items-center lg:pb-0 wide:items-end wide:pt-[calc(45svh-6rem)] wide:pb-0"
							style:--seconds={seconds(i)}
							aria-current={i === active ? 'step' : undefined}
						>
							<article
								class={cx(
									// Phones/tablets: the card docks above the contact bar while its stage is active,
									// keeping the top of the screen clear for the film. Desktop landscape: a wide,
									// low caption docked along the bottom, over the lawn, below the villa. The step's
									// top padding and the caption's matching negative margin let each caption reach
									// the dock as its stage starts and push the previous one out of it. Solid tint
									// rather than backdrop-blur: blurring a playing video every frame makes
									// scrolling stutter.
									'sticky bottom-[calc(5.5rem+env(safe-area-inset-bottom))] w-full max-w-md rounded-md border bg-ink-900/90 p-5 transition-[border-color] duration-700 ease-out-expo sm:p-7 lg:static lg:bg-ink-900/85 lg:p-9',
									'wide:sticky wide:bottom-8 wide:mx-auto wide:-mb-[calc(45svh-6rem)] wide:grid wide:max-w-5xl wide:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] wide:items-end wide:gap-x-10 wide:bg-ink-900/80 wide:px-8 wide:py-6',
									i === active ? 'border-copper-400/60' : 'border-limestone-100/12'
								)}
							>
								<div>
									<div class="flex items-center justify-between text-label uppercase">
										<span class="text-copper-300"
											>Stage {String(i + 1).padStart(2, '0')} / {String(steps.length).padStart(
												2,
												'0'
											)}</span
										>
										{#if step.duration}<span class="text-limestone-400">{step.duration}</span>{/if}
									</div>
									<h3
										class="mt-4 font-display text-[1.65rem] leading-tight font-medium sm:text-display-md lg:mt-6 wide:mt-3 wide:text-display-sm"
									>
										{step.title}
									</h3>
								</div>
								<div>
									{#if step.description}<p
											class="mt-3 text-[0.95rem] leading-relaxed text-limestone-200 lg:mt-4 lg:text-base wide:mt-0"
										>
											{step.description}
										</p>{/if}
									<div class="mt-8 h-px w-full bg-limestone-100/12 wide:mt-5">
										<div
											class="h-px origin-left bg-copper-400 transition-transform duration-700 ease-out-expo"
											style:transform="scaleX({i < active ? 1 : i === active ? 0.5 : 0})"
										></div>
									</div>
								</div>
							</article>
						</li>
					{/each}
				</ol>
			</div>
		{/if}
	</div>
</section>

<style>
	/* Scroll distance per second of film, with a floor so short stages can still be read. A
	   screen of scrolling plays about 4.5 s of the film, so each building stage stays in view. */
	.story-step {
		min-height: max(90svh, calc(var(--seconds) * 22svh));
	}
	@media (min-width: 64rem) {
		.story-step {
			min-height: max(80svh, calc(var(--seconds) * 22svh));
		}
	}
	/* Only tell visitors about loading when it takes long enough to notice. */
	.film-loading {
		animation: still-in 300ms ease-out 1.2s both;
	}
	/* Portrait screens: the 16:9 film sits letterboxed under the header.
	   Landscape screens: full-bleed, with the villa centred. */
	.film-frame {
		position: absolute;
		inset-inline: 0;
		top: calc(var(--spacing-header) + 0.75rem);
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		/* Fade the lower edge into the ink background so hero copy that runs over it stays legible. */
		mask-image: linear-gradient(to bottom, #000 45%, transparent);
		filter: brightness(0.8);
	}
	@media (min-aspect-ratio: 5/4) {
		.film-frame {
			inset: 0;
			height: 100%;
			aspect-ratio: auto;
			mask-image: none;
			filter: none;
		}
	}
	.film-still {
		animation: still-in 600ms ease-out both;
	}
	@keyframes still-in {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.scroll-cue) {
			animation: cue 2.2s var(--ease-in-out-quint) infinite;
		}
	}
	@keyframes cue {
		0% {
			transform: translateY(-160%);
		}
		45%,
		55% {
			transform: translateY(0);
		}
		100% {
			transform: translateY(160%);
		}
	}
</style>
