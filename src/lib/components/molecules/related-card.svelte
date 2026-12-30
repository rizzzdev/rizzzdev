<script lang="ts">
	import { resolve } from '$app/paths';
	import { Badge, Thumb } from '$lib/components';

	let {
		href,
		title,
		sub,
		num,
		badge,
		year,
		thumbnail
	}: {
		href: string;
		title: string;
		sub: string;
		num?: string;
		badge?: string;
		year?: string;
		thumbnail?: string;
	} = $props();
</script>

<a href={resolve(href)} class="related-card card-lift card flex h-full flex-col p-5 sm:p-6 lg:p-8">
	<!-- full-bleed: selalu tampil (thumbnail atau fallback) agar tinggi kartu seragam di grid -->
	<div
		class="aspect-art -mx-5 -mt-5 mb-5 overflow-hidden border-b border-line sm:-mx-6 sm:-mt-6 sm:mb-6 lg:-mx-8 lg:-mt-8 lg:mb-6"
	>
		<Thumb path={thumbnail} {title} meta={badge ?? num} fit="contain" />
	</div>
	<div class="flex items-center justify-between gap-3">
		{#if badge}
			<Badge>{badge}</Badge>
		{:else if num}
			<span class="outline-num font-mono text-outline-lg" aria-hidden="true">{num}</span>
		{/if}
		{#if year}
			<span class="font-mono text-meta tracking-mono text-ink-mute">{year}</span>
		{/if}
	</div>
	<h4 class="card-title mt-5 sm:mt-6">{title}</h4>
	<p class="mt-2 text-caption text-ink-mute">{sub}</p>
</a>
