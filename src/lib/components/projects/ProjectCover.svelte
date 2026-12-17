<!--
	A project's main picture at its own ratio, never cropped. When there is a dusk version of the
	same view, a Day / Dusk switch cross-fades between the two.
-->
<script lang="ts">
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { imageRatio } from '$lib/sanity/image';
	import type { ProjectCard } from '$lib/types';
	import { MEDIA_LABELS, cx } from '$lib/utils';
	import Img from '$lib/components/ui/Img.svelte';

	type Props = {
		project: ProjectCard;
		sizes?: string;
		priority?: boolean;
		/** Makes the picture a link (the switch stays a separate control). */
		href?: string;
	};
	let { project, sizes = '100vw', priority = false, href }: Props = $props();

	let dusk = $state(false);
	/** The dusk picture is only fetched once the visitor reaches for the switch. */
	let wanted = $state(false);
	const ratio = $derived(imageRatio(project.coverImage));
	const options = [
		{ value: false, label: 'Day', Icon: Sun },
		{ value: true, label: 'Dusk', Icon: Moon }
	];
</script>

<div class="group relative overflow-hidden rounded-md bg-ink-800" style:aspect-ratio={ratio}>
	<svelte:element
		this={href ? 'a' : 'div'}
		{href}
		class="absolute inset-0 block"
		aria-label={href ? `View ${project.title}` : undefined}
	>
		<Img image={project.coverImage} {priority} {sizes} class="h-full w-full" />
		{#if project.coverDusk && wanted}
			<Img
				image={project.coverDusk}
				{sizes}
				class={cx(
					'absolute! inset-0 h-full w-full transition-opacity duration-1000 ease-out-quart',
					dusk ? 'opacity-100' : 'opacity-0'
				)}
			/>
		{/if}
	</svelte:element>

	{#if project.mediaKind}
		<span
			class="pointer-events-none absolute bottom-3 left-3 rounded-pill bg-ink-900/70 px-3 py-1.5 font-mono text-[0.65rem] tracking-wider text-limestone-50 uppercase backdrop-blur-sm sm:bottom-4 sm:left-4"
			>{MEDIA_LABELS[project.mediaKind]}</span
		>
	{/if}

	{#if project.coverDusk}
		<div
			role="group"
			aria-label="Time of day"
			class="absolute right-3 bottom-3 flex gap-1 rounded-pill bg-ink-900/70 p-1 text-limestone-50 backdrop-blur-sm sm:right-4 sm:bottom-4"
			onpointerenter={() => (wanted = true)}
			onfocusin={() => (wanted = true)}
		>
			{#each options as { value, label, Icon } (label)}
				<button
					type="button"
					aria-pressed={dusk === value}
					class="inline-flex min-h-9 items-center gap-1.5 rounded-pill px-3 text-xs font-semibold transition-colors duration-300 aria-pressed:bg-limestone-50 aria-pressed:text-ink-900"
					onclick={() => {
						wanted = true;
						dusk = value;
					}}
				>
					<Icon size={14} aria-hidden="true" />
					{label}
				</button>
			{/each}
		</div>
	{/if}
</div>
