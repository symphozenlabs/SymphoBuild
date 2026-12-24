<!--
	Project spreads: the street elevation large and whole, then a strip of rooms from the same
	home. A portrait or square elevation takes half the width and its rooms fill the column
	beside it. Every picture keeps its own ratio.
-->
<script lang="ts">
	import type { ProjectCard, SanityImage } from '$lib/types';
	import { TYPE_LABELS, cx, formatArea, formatBedrooms } from '$lib/utils';
	import { reveal } from '$lib/motion/actions';
	import { imageRatio } from '$lib/sanity/image';
	import Button from '$lib/components/ui/Button.svelte';
	import Img from '$lib/components/ui/Img.svelte';
	import SectionHeading from '$lib/components/ui/SectionHeading.svelte';
	import ProjectCover from '$lib/components/projects/ProjectCover.svelte';

	let { heading, intro, projects }: { heading?: string; intro?: string; projects: ProjectCard[] } =
		$props();

	/* Two rooms to a row (always on phones), each as wide as its ratio asks, so both pictures in a row are equally
	   tall. 0.76rem is the 0.75rem gap plus a hair, so rounding never wraps the second one. */
	const pairFlex = (strip: SanityImage[], j: number) => {
		const own = imageRatio(strip[j]);
		const other = strip[j ^ 1];
		return `0 0 calc((100% - 0.76rem) * ${other ? own / (own + imageRatio(other)) : 1})`;
	};
	const facts = (p: ProjectCard) =>
		[
			['Location', [p.location?.locality, p.location?.city].filter(Boolean).join(', ')],
			['Homes', formatBedrooms(p.bedrooms)],
			['Area', formatArea(p.areaRange)],
			['Price', p.priceDisplay]
		].filter(([, v]) => v) as [string, string][];
</script>

{#snippet room(image: SanityImage, j: number, vw: number, pair: string, row = pair)}
	<li
		class="min-w-0 flex-(--pair) overflow-hidden rounded-md sm:flex-(--row)"
		style:--pair={pair}
		style:--row={row}
		style:aspect-ratio={imageRatio(image)}
		use:reveal={{ delay: j * 80 }}
	>
		<Img {image} sizes="(min-width: 640px) {vw}vw, 60vw" class="h-full w-full" />
	</li>
{/snippet}

<section class="relative py-section" aria-labelledby="featured-heading">
	<div class="container-page">
		<div class="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
			<SectionHeading id="featured-heading" number="SA—03" eyebrow="Projects" {heading} {intro} />
			<Button href="/projects" variant="secondary" class="self-start lg:self-auto"
				>All projects</Button
			>
		</div>

		<ol class="mt-10 flex flex-col gap-14 lg:gap-20">
			{#each projects as project, i (project._id)}
				{@const reverse = i % 2 === 1}
				{@const compact = imageRatio(project.coverImage) < 1.2}
				{@const strip = project.preview ?? []}
				<li>
					<div class="grid gap-6 lg:grid-cols-12 lg:gap-10">
						<div
							class={cx(
								compact ? 'lg:col-span-6' : 'lg:col-span-8',
								reverse && (compact ? 'lg:order-2 lg:col-start-7' : 'lg:order-2 lg:col-start-5')
							)}
							use:reveal={{ mode: 'mask' }}
						>
							<ProjectCover
								{project}
								href="/projects/{project.slug}"
								sizes={compact
									? '(min-width: 1024px) 48vw, 100vw'
									: '(min-width: 1024px) 64vw, 100vw'}
							/>
						</div>
						<div
							class={cx(
								'flex flex-col border-ink-900/15 lg:border-t lg:pt-5',
								compact ? 'lg:col-span-6' : 'lg:col-span-4',
								reverse && 'lg:order-1'
							)}
						>
							<p class="text-label text-copper-600 uppercase" use:reveal>
								{TYPE_LABELS[project.propertyType]}
							</p>
							<h3 class="mt-3 font-display text-display-lg font-medium" use:reveal={{ delay: 80 }}>
								<a href="/projects/{project.slug}" class="link-dim">{project.title}</a>
							</h3>
							{#if project.tagline}<p
									class={cx(
										'mt-4 max-w-md text-lede text-ink-600',
										!compact && 'lg:mt-auto lg:pt-6'
									)}
									use:reveal={{ delay: 140 }}
								>
									{project.tagline}
								</p>{/if}
							{#if facts(project).length}
								<dl
									class="mt-6 grid grid-cols-2 border-t border-ink-900/12"
									use:reveal={{ delay: 200 }}
								>
									{#each facts(project) as [label, value] (label)}
										<div class="border-b border-ink-900/12 py-4 pr-4">
											<dt class="text-label text-ink-500 uppercase">{label}</dt>
											<dd class="mt-1 font-medium">{value}</dd>
										</div>
									{/each}
								</dl>
							{/if}
							<div class="mt-4" use:reveal={{ delay: 220 }}>
								<Button href="/projects/{project.slug}" variant="ghost">See the whole home</Button>
							</div>
							{#if strip.length && compact}
								<ul class="mt-6 flex flex-wrap gap-3 lg:mt-auto lg:pt-6">
									{#each strip as image, j (image._key ?? j)}
										{@render room(image, j, 25, pairFlex(strip, j))}
									{/each}
								</ul>
							{/if}
						</div>
					</div>

					{#if strip.length && !compact}
						<ul class="mt-3 flex flex-wrap gap-3 sm:flex-nowrap">
							{#each strip as image, j (image._key ?? j)}
								{@const ratio = imageRatio(image)}
								{@render room(
									image,
									j,
									Math.round(ratio * 17),
									pairFlex(strip, j),
									`${ratio * 100} 1 ${ratio * 8}rem`
								)}
							{/each}
						</ul>
					{/if}
				</li>
			{/each}
		</ol>
	</div>
</section>
