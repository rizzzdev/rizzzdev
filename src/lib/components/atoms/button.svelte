<script lang="ts">
	import { Icon } from '$lib/components';
	import type { IconName } from '$lib/components';
	import type { Snippet } from 'svelte';

	type Variant = 'solid' | 'outline' | 'ghost';

	let {
		variant = 'solid',
		href,
		download = false,
		icon,
		iconSize = 16,
		ariaLabel,
		target,
		rel,
		type = 'button',
		disabled = false,
		class: className = '',
		onclick,
		children
	}: {
		variant?: Variant;
		href?: string;
		download?: boolean;
		icon?: IconName;
		iconSize?: number;
		ariaLabel?: string;
		target?: string;
		rel?: string;
		type?: 'button' | 'submit';
		disabled?: boolean;
		class?: string;
		onclick?: (event: MouseEvent) => void;
		children?: Snippet;
	} = $props();
</script>

{#if href}
	<!-- `download` hanya dirender saat truthy: atribut `download` yang hadir
		 (meski bernilai "false") membuat browser men-download target link. -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -- Button adalah wrapper umum:
		 href bisa path internal, fragment (#projects), atau eksternal (mailto/http) —
		 resolve() tidak bisa diterapkan tanpa syarat di sini. -->
	<a
		{href}
		download={download || undefined}
		aria-label={ariaLabel}
		{target}
		{rel}
		{onclick}
		class="btn btn-{variant} {className}"
	>
		{@render children?.()}
		{#if icon}<Icon name={icon} size={iconSize} />{/if}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<button {type} aria-label={ariaLabel} {disabled} {onclick} class="btn btn-{variant} {className}">
		{@render children?.()}
		{#if icon}<Icon name={icon} size={iconSize} />{/if}
	</button>
{/if}
