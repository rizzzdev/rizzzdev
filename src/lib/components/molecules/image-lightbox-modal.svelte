<script lang="ts">
	import { tick } from 'svelte';
	import { Icon } from '$lib/components/atoms';
	import type { GalleryMediaItem } from '$lib/data';
	import { thumbnailSrc } from '$lib/features/api';
	import { content } from '$lib/features/cms';
	import { formatSlideCounter, stepSlideIndex } from '$lib/features/portfolio';

	interface ImageLightboxModalProperties {
		open?: boolean;
		items: GalleryMediaItem[];
		activeIndex?: number;
		title?: string;
		triggerElement?: HTMLElement | null;
	}

	let {
		open = $bindable(false),
		items,
		activeIndex = $bindable(0),
		title = '',
		triggerElement = null
	}: ImageLightboxModalProperties = $props();

	let isZoomed = $state(false);
	let closeButtonElement = $state<HTMLButtonElement | null>(null);

	const activeSlide = $derived(items[activeIndex] ?? items[0] ?? null);
	const slideCounterText = $derived(formatSlideCounter(activeIndex, items.length));

	$effect(() => {
		if (open) {
			isZoomed = false;
			if (typeof document !== 'undefined') {
				document.body.style.overflow = 'hidden';
			}
			void tick().then(() => {
				closeButtonElement?.focus();
			});
		} else if (typeof document !== 'undefined') {
			document.body.style.overflow = '';
		}

		return () => {
			if (typeof document !== 'undefined') {
				document.body.style.overflow = '';
			}
		};
	});

	function closeLightbox(): void {
		open = false;
		isZoomed = false;
		void tick().then(() => {
			triggerElement?.focus();
		});
	}

	function goToRelativeSlide(delta: number): void {
		if (items.length <= 1) {
			return;
		}
		activeIndex = stepSlideIndex(activeIndex, delta, items.length);
		isZoomed = false;
	}

	function handleWindowKeydown(keyboardEvent: KeyboardEvent): void {
		if (!open) {
			return;
		}
		if (keyboardEvent.key === 'Escape') {
			keyboardEvent.preventDefault();
			closeLightbox();
		} else if (keyboardEvent.key === 'ArrowLeft') {
			keyboardEvent.preventDefault();
			goToRelativeSlide(-1);
		} else if (keyboardEvent.key === 'ArrowRight') {
			keyboardEvent.preventDefault();
			goToRelativeSlide(1);
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#if open && activeSlide}
	<div
		class="fixed inset-0 z-[80] flex flex-col bg-black/95 text-white backdrop-blur-md"
		role="dialog"
		aria-modal="true"
		aria-label={title ? `${title} — ${activeSlide.alt || slideCounterText}` : slideCounterText}
	>
		<!-- Top Toolbar -->
		<div class="flex items-center justify-between gap-4 border-b border-white/15 px-4 py-3 sm:px-6">
			<div class="flex min-w-0 items-center gap-3">
				<span class="font-mono text-xs tracking-wider text-white/70">{slideCounterText}</span>
				{#if activeSlide.tag}
					<span
						class="border border-white/25 bg-white/10 px-2 py-0.5 font-mono text-[10px] tracking-wider uppercase"
					>
						{activeSlide.tag}
					</span>
				{/if}
				{#if title}
					<span class="hidden truncate text-xs text-white/70 sm:inline">{title}</span>
				{/if}
			</div>

			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => (isZoomed = !isZoomed)}
					class="inline-flex h-11 items-center gap-1.5 border border-white/25 px-3 font-mono text-xs uppercase transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					aria-label={isZoomed ? content.ui.detailZoomOut : content.ui.detailZoomIn}
				>
					<Icon name={isZoomed ? 'zoom_out' : 'zoom_in'} size={18} />
					<span class="hidden sm:inline">
						{isZoomed ? content.ui.detailZoomOut : content.ui.detailZoomIn}
					</span>
				</button>

				<button
					type="button"
					bind:this={closeButtonElement}
					onclick={closeLightbox}
					class="inline-flex size-11 items-center justify-center border border-white/25 transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					aria-label={content.ui.detailCloseLightbox}
				>
					<Icon name="close" size={20} />
				</button>
			</div>
		</div>

		<!-- Main Image Stage (Click backdrop to close when not zoomed) -->
		<div class="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8">
			{#if !isZoomed}
				<button
					type="button"
					onclick={closeLightbox}
					aria-label={content.ui.detailCloseLightbox}
					class="absolute inset-0 z-0 cursor-zoom-out"
					tabindex={-1}
				></button>
			{/if}

			<button
				type="button"
				onclick={() => (isZoomed = !isZoomed)}
				aria-label={isZoomed ? content.ui.detailZoomOut : content.ui.detailZoomIn}
				class="relative z-10 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white {isZoomed
					? 'cursor-zoom-out'
					: 'max-h-full max-w-full cursor-zoom-in'}"
			>
				<img
					src={thumbnailSrc(activeSlide.url)}
					alt={activeSlide.alt || activeSlide.caption || title}
					class="select-none transition-transform duration-300 {isZoomed
						? 'max-h-none max-w-none scale-150 sm:scale-175'
						: 'max-h-[78dvh] max-w-full object-contain'}"
				/>
			</button>

			{#if items.length > 1 && !isZoomed}
				<button
					type="button"
					onclick={() => goToRelativeSlide(-1)}
					aria-label={content.ui.detailPreviousSlide}
					class="absolute top-1/2 left-3 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center border border-white/30 bg-black/70 text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-6"
				>
					<Icon name="chevron_left" size={24} />
				</button>

				<button
					type="button"
					onclick={() => goToRelativeSlide(1)}
					aria-label={content.ui.detailNextSlide}
					class="absolute top-1/2 right-3 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center border border-white/30 bg-black/70 text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6"
				>
					<Icon name="chevron_right" size={24} />
				</button>
			{/if}
		</div>

		<!-- Bottom Caption Bar -->
		<div class="border-t border-white/15 bg-black/80 px-4 py-3.5 sm:px-6" aria-live="polite">
			<p class="mx-auto max-w-4xl text-center text-sm text-white/90">
				{activeSlide.caption || activeSlide.alt || title}
			</p>
		</div>
	</div>
{/if}
