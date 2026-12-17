<!-- Photographs of finished work, whole and uncropped, chosen in Studio ("Show on the home page"). -->
<script lang="ts">
	import type { GalleryItem } from '$lib/types';
	import { GALLERY_CATEGORIES } from '$lib/utils';
	import Button from '$lib/components/ui/Button.svelte';
	import PhotoWall from '$lib/components/ui/PhotoWall.svelte';
	import SectionHeading from '$lib/components/ui/SectionHeading.svelte';

	let { heading, intro, items }: { heading?: string; intro?: string; items: GalleryItem[] } =
		$props();
	const photos = $derived(
		items.map((i) => ({
			id: i._id,
			image: i.image,
			title: i.title,
			label: GALLERY_CATEGORIES[i.category]
		}))
	);
</script>

<section class="bg-limestone-200/60 py-section" aria-labelledby="work-heading">
	<div class="container-page">
		<div class="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
			<SectionHeading id="work-heading" eyebrow="Finished work" {heading} {intro} />
			<Button href="/gallery" variant="secondary" class="self-start lg:self-auto"
				>Open the gallery</Button
			>
		</div>
		<div class="mt-12 lg:mt-16"><PhotoWall {photos} size="lg" fill /></div>
	</div>
</section>
