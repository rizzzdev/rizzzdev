<script lang="ts">
	import { Icon } from '$lib/components/atoms';
	import type { GalleryMediaItem } from '$lib/data';
	import { thumbnailSrc } from '$lib/features/api';
	import { content } from '$lib/features/cms';
	import { clampSlideIndex, formatSlideCounter, stepSlideIndex } from '$lib/features/portfolio';
	import ImageLightboxModal from './image-lightbox-modal.svelte';

	interface DocumentationCarouselProperties {
		items: GalleryMediaItem[];
		title: string;
		heading?: string;
		subtitle?: string;
		class?: string;
	}

	let {
		items,
		title,
		heading = content.ui.detailDocumentation,
		subtitle = content.ui.detailDocumentationHint,
		class: className = ''
	}: DocumentationCarouselProperties = $props();

	let activeIndex = $state(0);
	let viewMode = $state<'carousel' | 'grid'>('carousel');
	let isLightboxOpen = $state(false);
	let lightboxTriggerElement = $state<HTMLElement | null>(null);
	let trackElement = $state<HTMLDivElement | null>(null);
	let carouselSectionElement = $state<HTMLElement | null>(null);
	let isProgrammaticScroll = $state(false);

	const safeActiveIndex = $derived(clampSlideIndex(activeIndex, items.length));
	const activeSlide = $derived(items[safeActiveIndex] ?? items[0] ?? null);
	const slideCounterText = $derived(formatSlideCounter(safeActiveIndex, items.length));

	function scrollToSlide(targetIndex: number): void {
		const boundedIndex = clampSlideIndex(targetIndex, items.length);
		activeIndex = boundedIndex;
		if (!trackElement) {
			return;
		}
		const slideWidth = trackElement.clientWidth;
		if (slideWidth <= 0) {
			return;
		}
		isProgrammaticScroll = true;
		trackElement.scrollTo({
			left: boundedIndex * slideWidth,
			behavior: 'smooth'
		});
		setTimeout(() => {
			isProgrammaticScroll = false;
		}, 380);
	}

	function stepSlide(delta: number): void {
		const nextIndex = stepSlideIndex(safeActiveIndex, delta, items.length);
		scrollToSlide(nextIndex);
	}

	function handleTrackScroll(): void {
		if (isProgrammaticScroll || !trackElement) {
			return;
		}
		const slideWidth = trackElement.clientWidth;
		if (slideWidth <= 0) {
			return;
		}
		const snappedIndex = Math.round(trackElement.scrollLeft / slideWidth);
		const boundedIndex = clampSlideIndex(snappedIndex, items.length);
		if (boundedIndex !== activeIndex) {
			activeIndex = boundedIndex;
		}
	}

	function openLightboxAt(targetIndex: number, triggerButton?: HTMLElement | null): void {
		activeIndex = clampSlideIndex(targetIndex, items.length);
		lightboxTriggerElement = triggerButton ?? null;
		isLightboxOpen = true;
	}

	function handleWindowKeydown(keyboardEvent: KeyboardEvent): void {
		if (
			isLightboxOpen ||
			viewMode !== 'carousel' ||
			items.length <= 1 ||
			!carouselSectionElement ||
			typeof document === 'undefined' ||
			!carouselSectionElement.contains(document.activeElement)
		) {
			return;
		}
		if (keyboardEvent.key === 'ArrowLeft') {
			keyboardEvent.preventDefault();
			stepSlide(-1);
		} else if (keyboardEvent.key === 'ArrowRight') {
			keyboardEvent.preventDefault();
			stepSlide(1);
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#if items.length > 0}
	<section
		bind:this={carouselSectionElement}
		aria-roledescription="carousel"
		aria-label={heading}
		class="mt-14 {className}"
	>
		<!-- Section Header + View Mode Toggle -->
		<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div>
				<span class="label-micro">{heading}</span>
				<p class="mt-2 max-w-2xl text-note text-ink-mute">{subtitle}</p>
			</div>

			<div class="flex items-center gap-3 self-start sm:self-auto">
				<span class="font-mono text-meta tracking-mono text-ink-mute">{slideCounterText}</span>
				{#if items.length > 1}
					<div
						class="inline-flex border border-line bg-surface-2 p-0.5"
						role="group"
						aria-label="Tampilan dokumentasi"
					>
						<button
							type="button"
							onclick={() => (viewMode = 'carousel')}
							class="inline-flex h-8 items-center gap-1.5 px-3 font-mono text-[11px] uppercase transition-colors {viewMode ===
							'carousel'
								? 'bg-ink font-semibold text-base'
								: 'text-ink-mute hover:text-ink'}"
						>
							<Icon name="view_carousel" size={14} />
							<span>{content.ui.detailViewCarousel}</span>
						</button>
						<button
							type="button"
							onclick={() => (viewMode = 'grid')}
							class="inline-flex h-8 items-center gap-1.5 px-3 font-mono text-[11px] uppercase transition-colors {viewMode ===
							'grid'
								? 'bg-ink font-semibold text-base'
								: 'text-ink-mute hover:text-ink'}"
						>
							<Icon name="grid_view" size={14} />
							<span>{content.ui.detailViewGrid}</span>
						</button>
					</div>
				{/if}
			</div>
		</div>

		{#if viewMode === 'carousel'}
			<div class="card overflow-hidden border border-line bg-surface">
				<!-- Scroll-Snap Carousel Viewport -->
				<div class="relative">
					<div
						bind:this={trackElement}
						onscroll={handleTrackScroll}
						class="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
					>
						{#each items as slideItem, slideIndex (`${slideItem.url}-${slideIndex}`)}
							<div
								class="relative w-full flex-shrink-0 snap-center bg-surface-2"
								aria-hidden={slideIndex !== safeActiveIndex}
							>
								<button
									type="button"
									onclick={(clickEvent) =>
										openLightboxAt(slideIndex, clickEvent.currentTarget as HTMLElement)}
									aria-label={`${content.ui.detailExpandImage}: ${slideItem.alt || slideItem.caption || title}`}
									class="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
								>
									<img
										src={thumbnailSrc(slideItem.url)}
										alt={slideItem.alt || slideItem.caption || `${title} — ${slideIndex + 1}`}
										loading={slideIndex === 0 ? 'eager' : 'lazy'}
										class="size-full object-contain transition-transform duration-500 group-hover:scale-[1.01]"
									/>
									<span
										class="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 border border-line bg-base/85 px-2.5 py-1 font-mono text-[10px] tracking-wider text-ink uppercase opacity-90 backdrop-blur-sm transition-opacity group-hover:opacity-100"
									>
										<Icon name="open_in_full" size={12} />
										<span>{content.ui.detailExpandImage}</span>
									</span>
								</button>
							</div>
						{/each}
					</div>

					<!-- Prev / Next Floating Controls (>= 44x44px hit targets) -->
					{#if items.length > 1}
						<button
							type="button"
							onclick={() => stepSlide(-1)}
							aria-label={content.ui.detailPreviousSlide}
							class="absolute top-1/2 left-3 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center border border-line-soft bg-base/80 text-ink backdrop-blur-sm transition-colors hover:border-ink hover:bg-ink hover:text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
						>
							<Icon name="chevron_left" size={22} />
						</button>

						<button
							type="button"
							onclick={() => stepSlide(1)}
							aria-label={content.ui.detailNextSlide}
							class="absolute top-1/2 right-3 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center border border-line-soft bg-base/80 text-ink backdrop-blur-sm transition-colors hover:border-ink hover:bg-ink hover:text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
						>
							<Icon name="chevron_right" size={22} />
						</button>
					{/if}
				</div>

				<!-- Caption & Live Region Bar -->
				{#if activeSlide}
					<div
						class="flex flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
						aria-live="polite"
					>
						<div class="flex min-w-0 flex-1 items-start gap-3">
							<span class="mt-0.5 font-mono text-xs font-semibold text-ink-faint">
								{String(safeActiveIndex + 1).padStart(2, '0')}
							</span>
							<div class="flex min-w-0 flex-1 flex-col gap-1">
								{#if activeSlide.tag}
									<span
										class="w-fit border border-line-soft bg-surface-2 px-2 py-0.5 font-mono text-[10px] tracking-wider text-ink-soft uppercase"
									>
										{activeSlide.tag}
									</span>
								{/if}
								<p class="text-sm leading-relaxed text-ink-soft">
									{activeSlide.caption || activeSlide.alt || title}
								</p>
							</div>
						</div>

						<button
							type="button"
							onclick={(clickEvent) =>
								openLightboxAt(safeActiveIndex, clickEvent.currentTarget as HTMLElement)}
							class="inline-flex h-11 flex-shrink-0 items-center justify-center gap-2 border border-line px-4 font-mono text-[11px] text-ink-soft uppercase transition-colors hover:border-ink hover:text-ink"
						>
							<Icon name="zoom_in" size={16} />
							<span>{content.ui.detailExpandImage}</span>
						</button>
					</div>
				{/if}

				<!-- Thumbnail Strip -->
				{#if items.length > 1}
					<div class="flex gap-2 overflow-x-auto border-t border-line bg-surface-2/50 p-3">
						{#each items as thumbItem, thumbIndex (`thumb-${thumbItem.url}-${thumbIndex}`)}
							{@const isActive = thumbIndex === safeActiveIndex}
							<button
								type="button"
								onclick={() => scrollToSlide(thumbIndex)}
								aria-label={`Slide ${thumbIndex + 1}: ${thumbItem.caption || thumbItem.alt || title}`}
								aria-current={isActive ? 'true' : undefined}
								class="relative h-14 w-24 flex-shrink-0 overflow-hidden border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink {isActive
									? 'border-ink opacity-100 ring-1 ring-ink'
									: 'border-line opacity-55 hover:opacity-90'}"
							>
								<img
									src={thumbnailSrc(thumbItem.url)}
									alt=""
									loading="lazy"
									class="size-full object-cover"
								/>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{:else}
			<!-- Alternative Non-Linear Grid Overview -->
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each items as gridItem, gridIndex (`grid-${gridItem.url}-${gridIndex}`)}
					<button
						type="button"
						onclick={(clickEvent) =>
							openLightboxAt(gridIndex, clickEvent.currentTarget as HTMLElement)}
						class="card card-lift group flex flex-col overflow-hidden border border-line bg-surface text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
					>
						<div class="relative aspect-[16/10] w-full overflow-hidden bg-surface-2">
							<img
								src={thumbnailSrc(gridItem.url)}
								alt={gridItem.alt || gridItem.caption || `${title} — ${gridIndex + 1}`}
								loading="lazy"
								class="size-full object-cover transition-transform duration-500 group-hover:scale-105"
							/>
							<span
								class="absolute top-2.5 left-2.5 border border-line bg-base/85 px-2 py-0.5 font-mono text-[10px] text-ink"
							>
								{String(gridIndex + 1).padStart(2, '0')}
							</span>
						</div>
						<div class="flex flex-1 flex-col gap-1.5 p-4">
							{#if gridItem.tag}
								<span
									class="w-fit border border-line-soft bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-ink-mute uppercase"
								>
									{gridItem.tag}
								</span>
							{/if}
							<p class="text-caption text-ink-soft">
								{gridItem.caption || gridItem.alt || title}
							</p>
						</div>
					</button>
				{/each}
			</div>
		{/if}
	</section>

	<ImageLightboxModal
		bind:open={isLightboxOpen}
		{items}
		bind:activeIndex
		{title}
		triggerElement={lightboxTriggerElement}
	/>
{/if}
