<script lang="ts">
	import type { SanityImage } from '$lib/types';
	import PhotoWall from '$lib/components/ui/PhotoWall.svelte';

	let { images }: { images: SanityImage[] } = $props();
	const photos = $derived(
		images.map((image, i) => ({ id: image._key ?? String(i), image, title: image.caption }))
	);
</script>

<PhotoWall {photos} size="lg" />
