<!--
	The Brick & Grid logo: the mark beside the name. Gold on dark, as the client supplied it; ink on
	light, where the gold would be too faint to read. A logo uploaded in Site Settings replaces it.
-->
<script lang="ts">
	import { LOGO } from '$lib/brand';
	import { imageRatio, imageUrl } from '$lib/sanity/image';
	import type { SanityImage } from '$lib/types';
	import { cx } from '$lib/utils';

	let {
		name = 'Brick & Grid',
		logo,
		class: className = ''
	}: {
		name?: string;
		logo?: SanityImage;
		class?: string;
	} = $props();
	const src = $derived(logo ? imageUrl(logo, 480) : undefined);
</script>

{#if src}
	<img
		{src}
		alt={logo?.alt || name}
		class={cx('w-auto', className)}
		width={Math.round(imageRatio(logo) * 44)}
		height="44"
	/>
{:else}
	<svg
		viewBox="0 0 753 160"
		class={cx('fill-ink-900 [.on-dark_&]:fill-[#f5ce95]', className)}
		role="img"
		aria-label={name}
	>
		<path d={LOGO.mark} fill-rule="evenodd" />
		<path d={LOGO.name} transform="translate(154 47.5)" />
	</svg>
{/if}
