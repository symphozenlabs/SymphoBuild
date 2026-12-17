<!--
	The Spacecraft Associates logo. `horizontal` sets the mark beside the name (header, as on the
	firm's own drawings); `stacked` is the full logo with the tagline. The name takes the text
	colour, so the logo works on light and dark. A logo uploaded in Site Settings replaces it.
-->
<script lang="ts">
	import { LOGO } from '$lib/brand';
	import { imageRatio, imageUrl } from '$lib/sanity/image';
	import type { SanityImage } from '$lib/types';
	import { cx } from '$lib/utils';

	let {
		name = 'Spacecraft Associates',
		logo,
		layout = 'horizontal',
		class: className = ''
	}: {
		name?: string;
		logo?: SanityImage;
		layout?: 'horizontal' | 'stacked';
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
{:else if layout === 'stacked'}
	<svg viewBox="0 0 1026 728" class={className} fill-rule="evenodd" role="img" aria-label={name}>
		<path d={LOGO.mark} class="fill-[#b1b3b3]" />
		<path d={LOGO.name} fill="currentColor" />
		<path d={LOGO.associates} fill="currentColor" opacity="0.6" />
		<path d="M229 665h568v62H229z" class="fill-[#c5c6c6]" />
		<path d={LOGO.tagline} class="fill-[#2b2a29]" />
	</svg>
{:else}
	<svg viewBox="0 0 1850 402" class={className} fill-rule="evenodd" role="img" aria-label={name}>
		<path
			d={LOGO.mark}
			transform="translate(-362 0)"
			class="fill-[#9b9d9d] [.on-dark_&]:fill-[#b1b3b3]"
		/>
		<g transform="translate(382 -586) scale(1.43)" fill="currentColor">
			<path d={LOGO.name} />
			<path d={LOGO.associates} opacity="0.65" />
		</g>
	</svg>
{/if}
