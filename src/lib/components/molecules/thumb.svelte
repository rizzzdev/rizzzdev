<script lang="ts">
	import { thumbnailSrc } from '$lib/features/api';

	let {
		path,
		title,
		meta,
		eager = false,
		fit = 'cover'
	}: {
		path?: string;
		title: string;
		meta?: string;
		eager?: boolean;
		fit?: 'cover' | 'contain';
	} = $props();

	// Gagal dimuat (API mati / file dihapus) → fallback visual, bukan ikon rusak.
	let imageFailed = $state(false);
	const src = $derived(thumbnailSrc(path ?? ''));
	const showImage = $derived(Boolean(src) && !imageFailed);
	const imageClass = $derived(
		fit === 'contain' ? 'h-full w-full bg-art-bg object-contain' : 'h-full w-full object-cover'
	);
</script>

{#if showImage}
	<img
		{src}
		alt={title}
		class={imageClass}
		loading={eager ? 'eager' : 'lazy'}
		fetchpriority={eager ? 'high' : undefined}
		onerror={() => (imageFailed = true)}
	/>
{:else}
	<div class="thumb-fallback h-full w-full p-6">
		{#if meta}
			<span class="font-mono text-micro font-semibold tracking-label text-ink-faint uppercase">
				{meta}
			</span>
		{/if}
		<span class="card-title mt-auto">{title}</span>
	</div>
{/if}
