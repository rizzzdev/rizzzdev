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

<a href={resolve(href)} class="related-card card-lift card block p-8">
	{#if thumbnail}
		<!-- full-bleed: negatif margin menembus padding p-8 kartu -->
		<div class="aspect-art -mx-8 -mt-8 -mb-6 overflow-hidden border-b border-line">
			<Thumb path={thumbnail} {title} meta={badge} />
		</div>
	{/if}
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
	<h4 class="card-title mt-6">{title}</h4>
	<p class="mt-2 text-caption text-ink-mute">{sub}</p>
</a>
