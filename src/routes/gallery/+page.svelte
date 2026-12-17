<!--
	Filterable visual portfolio. Filters are links (?category=) so they work without JS;
	with JS they filter instantly with an animated reflow. Images open in the lightbox.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import { GALLERY_CATEGORIES, cx } from '$lib/utils';
	import Seo from '$lib/components/seo/Seo.svelte';
	import PageHero from '$lib/components/sections/PageHero.svelte';
	import PhotoWall from '$lib/components/ui/PhotoWall.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';

	let { data } = $props();
	let category = $state(page.url.searchParams.get('category') ?? '');

	const categories = $derived(
		Object.entries(GALLERY_CATEGORIES)
			.map(([value, label]) => ({
				value,
				label,
				count: data.items.filter((i) => i.category === value).length
			}))
			.filter((c) => c.count > 0)
	);
	const visible = $derived(
		category ? data.items.filter((i) => i.category === category) : data.items
	);
	const photos = $derived(
		visible.map((i) => ({
			id: i._id,
			image: i.image,
			title: i.title,
			label: i.project?.title ?? GALLERY_CATEGORIES[i.category]
		}))
	);

	function choose(e: MouseEvent, value: string) {
		e.preventDefault();
		category = value;
		const url = new URL(page.url);
		if (value) url.searchParams.set('category', value);
		else url.searchParams.delete('category');
		replaceState(url, {});
	}
</script>

<Seo seo={data.page?.seo} title="Gallery" />
<PageHero
	eyebrow={data.page?.hero?.eyebrow ?? 'Gallery'}
	heading={data.page?.hero?.heading ?? 'Gallery'}
	intro={data.page?.hero?.intro}
	crumbs={[{ label: 'Gallery' }]}
	sheet="SA—G · Portfolio"
/>

<section class="container-page pb-section" aria-labelledby="gallery-count">
	<nav
		aria-label="Gallery categories"
		class="-mx-1 flex [scrollbar-width:none] gap-2 overflow-x-auto px-1 pb-2"
	>
		{#each [{ value: '', label: 'All', count: data.items.length }, ...categories] as c (c.value)}
			<a
				href={c.value ? `?category=${c.value}` : '/gallery'}
				onclick={(e) => choose(e, c.value)}
				aria-current={category === c.value ? 'true' : undefined}
				class={cx(
					'inline-flex min-h-10 shrink-0 items-center gap-2 rounded-pill border px-4 text-sm font-medium transition-colors',
					category === c.value
						? 'border-ink-900 bg-ink-900 text-limestone-50'
						: 'border-ink-900/15 hover:border-ink-900/40'
				)}
			>
				{c.label}<span class="font-mono text-[0.68rem] opacity-60">{c.count}</span>
			</a>
		{/each}
	</nav>
	<p id="gallery-count" class="mt-6 font-mono text-label text-ink-500 uppercase" aria-live="polite">
		{visible.length} pictures
	</p>

	{#if visible.length}
		<div class="mt-8"><PhotoWall {photos} size="lg" filterable /></div>
	{:else}
		<EmptyState title="No images in this category yet" />
	{/if}
</section>
