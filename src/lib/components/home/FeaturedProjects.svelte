<!--
	Project spreads: the street elevation large and whole, then a strip of rooms from the same
	home. Every picture keeps its own ratio.
-->
<script lang="ts">
	import type { ProjectCard } from '$lib/types';
	import { TYPE_LABELS, cx, formatArea, formatBedrooms } from '$lib/utils';
	import { reveal } from '$lib/motion/actions';
	import { imageRatio } from '$lib/sanity/image';
	import Button from '$lib/components/ui/Button.svelte';
	import Img from '$lib/components/ui/Img.svelte';
	import SectionHeading from '$lib/components/ui/SectionHeading.svelte';
	import ProjectCover from '$lib/components/projects/ProjectCover.svelte';

	let { heading, intro, projects }: { heading?: string; intro?: string; projects: ProjectCard[] } =
		$props();

	const facts = (p: ProjectCard) =>
		[
			['Location', [p.location?.locality, p.location?.city].filter(Boolean).join(', ')],
			['Homes', formatBedrooms(p.bedrooms)],
			['Area', formatArea(p.areaRange)],
			['Price', p.priceDisplay]
		].filter(([, v]) => v) as [string, string][];
</script>

<section class="relative py-section" aria-labelledby="featured-heading">
	<div class="container-page">
		<div class="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
			<SectionHeading id="featured-heading" number="SA—03" eyebrow="Projects" {heading} {intro} />
			<Button href="/projects" variant="secondary" class="self-start lg:self-auto"
				>All projects</Button
			>
		</div>

		<ol class="mt-16 flex flex-col gap-24 lg:mt-20 lg:gap-36">
			{#each projects as project, i (project._id)}
				{@const reverse = i % 2 === 1}
				{@const compact = imageRatio(project.coverImage) < 1.2}
				{@const strip = project.preview ?? []}
				<li>
					<div class="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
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
						<div class={cx(compact ? 'lg:col-span-6' : 'lg:col-span-4', reverse && 'lg:order-1')}>
							<p class="font-mono text-label text-copper-600 uppercase" use:reveal>
								{TYPE_LABELS[project.propertyType]}
							</p>
							<h3
								class={cx(
									'mt-4 font-display font-light',
									compact ? 'text-display-lg' : 'text-display-md'
								)}
								use:reveal={{ delay: 80 }}
							>
								<a href="/projects/{project.slug}" class="link-dim">{project.title}</a>
							</h3>
							{#if project.tagline}<p
									class="mt-5 max-w-md text-lede text-ink-600"
									use:reveal={{ delay: 140 }}
								>
									{project.tagline}
								</p>{/if}
							{#if facts(project).length}
								<dl
									class="mt-8 grid grid-cols-2 border-t border-ink-900/12"
									use:reveal={{ delay: 200 }}
								>
									{#each facts(project) as [label, value] (label)}
										<div class="border-b border-ink-900/12 py-4 pr-4">
											<dt class="font-mono text-label text-ink-500 uppercase">{label}</dt>
											<dd class="mt-1 font-medium">{value}</dd>
										</div>
									{/each}
								</dl>
							{/if}
							<div class="mt-8" use:reveal={{ delay: 220 }}>
								<Button href="/projects/{project.slug}" variant="ghost">See the whole home</Button>
							</div>
						</div>
					</div>

					{#if strip.length}
						<ul class="mt-3 flex flex-wrap gap-2 sm:mt-4 sm:flex-nowrap sm:gap-4">
							{#each strip as image, j (image._key ?? j)}
								{@const ratio = imageRatio(image)}
								<li
									class="min-w-0 overflow-hidden rounded-md"
									style:flex="{ratio * 100} 1 {ratio * 8}rem"
									style:aspect-ratio={ratio}
									use:reveal={{ delay: j * 80 }}
								>
									<Img
										{image}
										sizes="(min-width: 640px) {Math.round(ratio * 17)}vw, 60vw"
										class="h-full w-full"
									/>
								</li>
							{/each}
						</ul>
					{/if}
				</li>
			{/each}
		</ol>
	</div>
</section>
