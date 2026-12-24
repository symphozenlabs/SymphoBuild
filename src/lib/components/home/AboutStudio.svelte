<!--
	Home "About" section: who the studio is, then the lines of work it focuses on (homes,
	commercial spaces) as aligned editorial plates that share one picture ratio.
-->
<script lang="ts">
	import type { HomeAbout } from '$lib/types';
	import { cx } from '$lib/utils';
	import { reveal } from '$lib/motion/actions';
	import { imageRatio } from '$lib/sanity/image';
	import CtaButton from '$lib/components/ui/CtaButton.svelte';
	import Img from '$lib/components/ui/Img.svelte';
	import SectionHeading from '$lib/components/ui/SectionHeading.svelte';

	let { about }: { about: HomeAbout } = $props();

	const areas = $derived(about.focusAreas ?? []);
	/* One shared ratio, the widest of the set, so the pictures and the text below them line up. */
	const ratio = $derived(Math.max(1.2, ...areas.map((a) => imageRatio(a.image))));
	const paragraphs = (text?: string) =>
		(text ?? '')
			.split(/\n\s*\n/)
			.map((p) => p.trim())
			.filter(Boolean);
</script>

<section class="relative py-section" aria-labelledby="about-heading">
	<div class="container-page">
		<div class="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
			<SectionHeading
				id="about-heading"
				number="SA—02"
				eyebrow={about.eyebrow ?? 'About us'}
				heading={about.heading}
				intro={about.intro}
				size="xl"
			/>
			{#if about.cta}
				<div class="self-start lg:self-auto" use:reveal={{ delay: 200 }}>
					<CtaButton cta={about.cta} variant="secondary" />
				</div>
			{/if}
		</div>

		{#if areas.length}
			<ol
				class={cx(
					'mt-10 grid gap-12 lg:gap-x-10',
					areas.length > 1 && 'md:grid-cols-2 md:gap-x-8',
					areas.length > 2 && 'lg:grid-cols-3'
				)}
			>
				{#each areas as area, i (area._key)}
					<li class="flex flex-col">
						{#if area.image}
							<div class="overflow-hidden rounded-md" use:reveal={{ mode: 'mask' }}>
								<Img
									image={area.image}
									aspect={ratio}
									sizes="(min-width: 768px) 50vw, 100vw"
									class="aspect-(--ratio)"
									style="--ratio: {ratio}"
								/>
							</div>
						{/if}
						<p class="mt-6 flex items-center gap-4 text-label text-ink-500 uppercase" use:reveal>
							<span class="text-copper-600">{String(i + 1).padStart(2, '0')}</span>
							<span class="h-px w-10 bg-ink-900/30"></span>
							{#if area.label}{area.label}{/if}
						</p>
						<h3
							class="mt-3 max-w-[26ch] font-display text-display-md font-medium"
							use:reveal={{ delay: 80 }}
						>
							{area.title}
						</h3>
						{#each paragraphs(area.text) as para, j (j)}
							<p
								class={cx(
									'max-w-[52ch]',
									j === 0 ? 'mt-3 text-lede text-ink-700' : 'mt-4 text-ink-600'
								)}
								use:reveal={{ delay: 140 + j * 60 }}
							>
								{para}
							</p>
						{/each}
						{#if area.cta}
							<div class="mt-5" use:reveal={{ delay: 260 }}>
								<CtaButton cta={area.cta} variant="ghost" />
							</div>
						{/if}
					</li>
				{/each}
			</ol>
		{/if}
	</div>
</section>
