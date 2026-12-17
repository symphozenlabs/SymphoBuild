<!--
	Justified photo rows: every picture keeps its own shape (landscape, portrait or square) and
	each row fills the width, so nothing is cropped. Pure CSS: a picture's flex basis and grow
	are both proportional to its ratio, which makes all heights in a row equal. Pictures open in
	the lightbox.
-->
<script lang="ts">
	import Expand from '@lucide/svelte/icons/expand';
	import { flip } from 'svelte/animate';
	import { fade, scale } from 'svelte/transition';
	import { prefersReducedMotion, reveal } from '$lib/motion/actions';
	import { imageRatio } from '$lib/sanity/image';
	import type { SanityImage } from '$lib/types';
	import Img from './Img.svelte';
	import Lightbox from './Lightbox.svelte';

	type Photo = { id: string; image: SanityImage; title?: string; label?: string };
	type Props = {
		photos: Photo[];
		/** Roughly how tall a row is on a large screen. */
		size?: 'md' | 'lg';
		/** Stretch the last row to the full width too (for short, hand-picked sets). */
		fill?: boolean;
		/** Animate pictures in and out when the list is filtered. */
		filterable?: boolean;
	};
	let { photos, size = 'md', fill = false, filterable = false }: Props = $props();

	let index = $state(-1);
	const items = $derived(photos.map((p) => ({ image: p.image, title: p.title, caption: p.label })));
	const dur = (ms: number) => (filterable && !prefersReducedMotion() ? ms : 0);
	const sizes = (ratio: number) =>
		`(min-width: 1024px) ${Math.round(ratio * (size === 'lg' ? 32 : 26))}rem, (min-width: 640px) ${Math.round(ratio * 20)}rem, 100vw`;
</script>

<ul class="wall" class:wall-lg={size === 'lg'} class:wall-fill={fill}>
	{#each photos as photo, i (photo.id)}
		{@const ratio = imageRatio(photo.image)}
		<li
			class="group relative overflow-hidden rounded-md"
			style:--ratio={ratio}
			animate:flip={{ duration: dur(550) }}
			in:scale={{ start: 0.96, duration: dur(400) }}
			out:fade={{ duration: dur(120) }}
		>
			<div class="h-full" use:reveal={{ delay: (i % 4) * 60 }}>
				<button
					type="button"
					class="block h-full w-full text-left"
					onclick={() => (index = i)}
					aria-label="View larger: {photo.image.alt || photo.title}"
				>
					<Img
						image={photo.image}
						alt=""
						sizes={sizes(ratio)}
						class="h-full w-full"
						imgClass="transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.03]"
					/>
					<span
						class="on-dark absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-ink-950/80 to-transparent p-4 pt-12 text-limestone-50 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-has-focus-visible:opacity-100"
						aria-hidden="true"
					>
						<span class="min-w-0">
							{#if photo.label}<span
									class="block font-mono text-[0.65rem] tracking-widest text-copper-300 uppercase"
									>{photo.label}</span
								>{/if}
							{#if photo.title}<span class="mt-1 block leading-snug font-medium">{photo.title}</span
								>{/if}
						</span>
						<Expand size={16} class="mb-1 shrink-0" />
					</span>
				</button>
			</div>
		</li>
	{/each}
</ul>

<Lightbox {items} bind:index />

<style>
	.wall {
		--row: 8rem;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.wall > li {
		/* ×100 so that even a single portrait (ratio below 1) grows to fill its row. */
		flex: calc(var(--ratio) * 100) 1 calc(var(--ratio) * var(--row));
		aspect-ratio: var(--ratio);
	}
	/* Takes the free space of the last row, so a leftover picture is not blown up. */
	.wall:not(.wall-fill)::after {
		content: '';
		flex: 100000 1 0;
	}
	@media (min-width: 640px) {
		.wall {
			--row: 14rem;
			gap: 0.75rem;
		}
	}
	@media (min-width: 1024px) {
		.wall {
			--row: 17rem;
		}
		.wall-lg {
			--row: 21rem;
		}
	}
</style>
