<script lang="ts">
	import { Icon } from '$lib/components/atoms';
	import {
		extractMarkdownImages,
		parseBlogBlocks,
		type InlineToken
	} from '$lib/features/blog';
	import { thumbnailSrc } from '$lib/features/api';
	import { content } from '$lib/features/cms';
	import ImageLightboxModal from './image-lightbox-modal.svelte';

	interface MarkdownArticleProperties {
		paragraphs: string[];
		emptyText?: string;
		class?: string;
	}

	let {
		paragraphs,
		emptyText = 'Belum ada konten artikel.',
		class: className = ''
	}: MarkdownArticleProperties = $props();

	const blocks = $derived(parseBlogBlocks(paragraphs));
	const articleImages = $derived(extractMarkdownImages(paragraphs));
	let copiedCodeIndex = $state<number | null>(null);
	let isLightboxOpen = $state(false);
	let activeLightboxIndex = $state(0);
	let lightboxTriggerElement = $state<HTMLElement | null>(null);

	function openImageLightbox(imageSrc: string, triggerButton?: HTMLElement | null): void {
		const matchedIndex = articleImages.findIndex((imageItem) => imageItem.url === imageSrc);
		activeLightboxIndex = matchedIndex >= 0 ? matchedIndex : 0;
		lightboxTriggerElement = triggerButton ?? null;
		isLightboxOpen = true;
	}

	async function copyCodeBlock(codeText: string, blockIndex: number): Promise<void> {
		if (typeof navigator === 'undefined' || !navigator.clipboard) {
			return;
		}
		try {
			await navigator.clipboard.writeText(codeText);
			copiedCodeIndex = blockIndex;
			setTimeout(() => {
				if (copiedCodeIndex === blockIndex) {
					copiedCodeIndex = null;
				}
			}, 1800);
		} catch {
			// clipboard unavailable
		}
	}

	function isExternalLink(href: string): boolean {
		return href.startsWith('http://') || href.startsWith('https://');
	}
</script>

{#snippet inlineTokens(tokens: InlineToken[])}
	{#each tokens as token, tokenIndex (tokenIndex)}
		{#if token.kind === 'strong'}
			<strong class="font-semibold text-ink">{token.value}</strong>
		{:else if token.kind === 'emphasis'}
			<em class="text-ink-soft italic">{token.value}</em>
		{:else if token.kind === 'code'}
			<code class="border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.875em] text-ink">
				{token.value}
			</code>
		{:else if token.kind === 'link'}
			<a
				href={token.href}
				target={isExternalLink(token.href) ? '_blank' : undefined}
				rel={isExternalLink(token.href) ? 'noopener noreferrer' : undefined}
				class="text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink"
			>
				{token.label}
			</a>
		{:else}
			{token.value}
		{/if}
	{/each}
{/snippet}

{#if blocks.length === 0}
	<p class="text-sm text-ink-faint italic">{emptyText}</p>
{:else}
	<div class="flex flex-col gap-6 {className}">
		{#each blocks as block, blockIndex (blockIndex)}
			{#if block.type === 'heading' && block.level === 2}
				<h2 id={block.id} class="mt-8 scroll-mt-24 font-serif text-lead text-ink">
					{block.text}
				</h2>
			{:else if block.type === 'heading' && block.level === 3}
				<h3 id={block.id} class="mt-4 scroll-mt-24 font-serif text-xl text-ink">
					{block.text}
				</h3>
			{:else if block.type === 'blockquote'}
				<blockquote
					class="border-l-2 border-line-strong bg-surface-2/60 px-5 py-3 text-ink-soft italic"
				>
					{@render inlineTokens(block.tokens)}
				</blockquote>
			{:else if block.type === 'list'}
				{#if block.ordered}
					<ol class="flex list-decimal flex-col gap-2.5 pl-6 text-ink-mute">
						{#each block.items as itemTokens, itemIndex (itemIndex)}
							<li class="leading-relaxed">{@render inlineTokens(itemTokens)}</li>
						{/each}
					</ol>
				{:else}
					<ul class="flex list-disc flex-col gap-2.5 pl-6 text-ink-mute">
						{#each block.items as itemTokens, itemIndex (itemIndex)}
							<li class="leading-relaxed">{@render inlineTokens(itemTokens)}</li>
						{/each}
					</ul>
				{/if}
			{:else if block.type === 'code'}
				<div class="overflow-hidden border border-line bg-surface-2">
					<div class="flex items-center justify-between border-b border-line px-4 py-2">
						<span class="font-mono text-[11px] tracking-wider text-ink-mute uppercase">
							{block.language}
						</span>
						<button
							type="button"
							onclick={() => copyCodeBlock(block.code, blockIndex)}
							class="font-mono text-[11px] tracking-wider text-ink-soft uppercase transition-colors hover:text-ink"
						>
							{copiedCodeIndex === blockIndex ? 'Copied' : 'Copy'}
						</button>
					</div>
					<pre class="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink"><code
							>{block.code}</code
						></pre>
				</div>
			{:else if block.type === 'image'}
				<figure class="my-2 overflow-hidden border border-line bg-surface-2">
					<button
						type="button"
						onclick={(clickEvent) =>
							openImageLightbox(block.src, clickEvent.currentTarget as HTMLElement)}
						aria-label={`${content.ui.detailExpandImage}: ${block.alt}`}
						class="group relative block w-full cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
					>
						<img
							src={thumbnailSrc(block.src)}
							alt={block.alt}
							loading="lazy"
							class="max-h-[32rem] w-full bg-surface-2 object-contain transition-transform duration-300 group-hover:scale-[1.01]"
						/>
						<span
							class="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 border border-line bg-base/85 px-2.5 py-1 font-mono text-[10px] tracking-wider text-ink uppercase opacity-80 backdrop-blur-sm transition-opacity group-hover:opacity-100"
						>
							<Icon name="open_in_full" size={12} />
							<span>{content.ui.detailExpandImage}</span>
						</span>
					</button>
					{#if block.caption}
						<figcaption class="border-t border-line px-4 py-2.5 text-xs text-ink-mute">
							{block.caption}
						</figcaption>
					{/if}
				</figure>
			{:else if block.type === 'paragraph'}
				<p class="leading-relaxed text-ink-mute">
					{@render inlineTokens(block.tokens)}
				</p>
			{/if}
		{/each}
	</div>

	{#if articleImages.length > 0}
		<ImageLightboxModal
			bind:open={isLightboxOpen}
			items={articleImages}
			bind:activeIndex={activeLightboxIndex}
			triggerElement={lightboxTriggerElement}
		/>
	{/if}
{/if}
