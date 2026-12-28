<script lang="ts">
	import { Button, Icon, Spinner } from '$lib/components/atoms';
	import type { GalleryMediaItem } from '$lib/data';
	import type { MediaAssetWithUsage } from '$lib/modules/media';
	import { deriveReadableAltFromFilename } from '$lib/modules/media';
	import { uploadImageBatch, type UploadBatchItemResult } from '$lib/features/media';
	import MediaLibraryPicker from './media-library-picker.svelte';

	interface GalleryUploadInputProperties {
		name?: string;
		label?: string;
		items?: GalleryMediaItem[];
		currentCoverUrl?: string;
		onSetCover?: (url: string) => void;
		class?: string;
	}

	let {
		name = 'gallery',
		label = 'Galeri Dokumentasi (Multi-Gambar)',
		items = $bindable<GalleryMediaItem[]>([]),
		currentCoverUrl = '',
		onSetCover,
		class: className = ''
	}: GalleryUploadInputProperties = $props();

	let fileInputElement = $state<HTMLInputElement | null>(null);
	let isUploading = $state(false);
	let isDragOver = $state(false);
	let isPickerOpen = $state(false);
	let uploadProgressText = $state('');
	let uploadErrorMessage = $state('');
	let draggedIndex = $state<number | null>(null);
	let dragTargetIndex = $state<number | null>(null);
	let manualUrlInput = $state('');
	let showManualUrlBox = $state(false);

	const serializedGalleryJson = $derived(
		JSON.stringify(
			items
				.filter((galleryItem) => galleryItem.url.trim().length > 0)
				.map((galleryItem) => {
					const cleanTag = galleryItem.tag?.trim();
					return cleanTag
						? {
								url: galleryItem.url.trim(),
								alt: galleryItem.alt.trim(),
								caption: galleryItem.caption.trim(),
								tag: cleanTag
							}
						: {
								url: galleryItem.url.trim(),
								alt: galleryItem.alt.trim(),
								caption: galleryItem.caption.trim()
							};
				})
		)
	);

	async function handleUploadFiles(selectedFiles: File[]): Promise<void> {
		const validImages = selectedFiles.filter((fileItem) => fileItem.type.startsWith('image/'));
		if (validImages.length === 0) {
			return;
		}

		isUploading = true;
		uploadErrorMessage = '';
		uploadProgressText = `Mengonversi 0 / ${validImages.length} gambar ke WebP...`;

		const batchResults: UploadBatchItemResult[] = await uploadImageBatch(validImages, {
			concurrency: 2,
			onItemSettled: (_settledItem, completedCount, totalCount) => {
				uploadProgressText = `Mengonversi ${completedCount} / ${totalCount} gambar ke WebP...`;
			}
		});

		const newGalleryItems: GalleryMediaItem[] = [];
		const errors: string[] = [];

		for (const itemResult of batchResults) {
			if (itemResult.status === 'success' && itemResult.result) {
				const readableAlt =
					itemResult.result.asset?.defaultAlt ||
					deriveReadableAltFromFilename(itemResult.file.name);
				newGalleryItems.push({
					url: itemResult.result.url,
					alt: readableAlt,
					caption: '',
					tag: ''
				});
			} else if (itemResult.status === 'error') {
				errors.push(`${itemResult.file.name}: ${itemResult.errorMessage ?? 'Gagal'}`);
			}
		}

		if (newGalleryItems.length > 0) {
			items = [...items, ...newGalleryItems];
		}
		if (errors.length > 0) {
			uploadErrorMessage = errors.join(' · ');
		}

		isUploading = false;
		uploadProgressText = '';
		if (fileInputElement) {
			fileInputElement.value = '';
		}
	}

	async function handleFileInputChanged(changeEvent: Event): Promise<void> {
		const targetInput = changeEvent.target as HTMLInputElement;
		if (!targetInput.files || targetInput.files.length === 0) {
			return;
		}
		await handleUploadFiles(Array.from(targetInput.files));
	}

	async function handleDropFiles(dragEvent: DragEvent): Promise<void> {
		dragEvent.preventDefault();
		isDragOver = false;
		const droppedFiles = dragEvent.dataTransfer?.files;
		if (droppedFiles && droppedFiles.length > 0) {
			await handleUploadFiles(Array.from(droppedFiles));
		}
	}

	async function handlePasteFiles(clipboardEvent: ClipboardEvent): Promise<void> {
		const clipboardItems = clipboardEvent.clipboardData?.items;
		if (!clipboardItems) {
			return;
		}
		const pastedImages: File[] = [];
		for (const clipboardItem of Array.from(clipboardItems)) {
			if (clipboardItem.type.startsWith('image/')) {
				const extractedFile = clipboardItem.getAsFile();
				if (extractedFile) {
					pastedImages.push(extractedFile);
				}
			}
		}
		if (pastedImages.length > 0) {
			clipboardEvent.preventDefault();
			await handleUploadFiles(pastedImages);
		}
	}

	function handleLibrarySelected(selectedAssets: MediaAssetWithUsage[]): void {
		const existingUrls = new Set(items.map((galleryItem) => galleryItem.url));
		const additions: GalleryMediaItem[] = selectedAssets
			.filter((assetItem) => !existingUrls.has(assetItem.url))
			.map((assetItem) => ({
				url: assetItem.url,
				alt: assetItem.defaultAlt || deriveReadableAltFromFilename(assetItem.filename),
				caption: '',
				tag: ''
			}));
		if (additions.length > 0) {
			items = [...items, ...additions];
		}
	}

	function addManualUrl(): void {
		const trimmedUrl = manualUrlInput.trim();
		if (!trimmedUrl) {
			return;
		}
		items = [
			...items,
			{
				url: trimmedUrl,
				alt: 'Project documentation slide',
				caption: '',
				tag: ''
			}
		];
		manualUrlInput = '';
		showManualUrlBox = false;
	}

	function updateSlideField(
		targetIndex: number,
		fieldKey: 'caption' | 'alt' | 'tag',
		nextValue: string
	): void {
		items = items.map((currentItem, itemIndex) =>
			itemIndex === targetIndex ? { ...currentItem, [fieldKey]: nextValue } : currentItem
		);
	}

	function removeSlide(targetIndex: number): void {
		items = items.filter((_, itemIndex) => itemIndex !== targetIndex);
	}

	function moveSlide(fromIndex: number, toIndex: number): void {
		if (toIndex < 0 || toIndex >= items.length || fromIndex === toIndex) {
			return;
		}
		const reordered = [...items];
		const [movedItem] = reordered.splice(fromIndex, 1);
		reordered.splice(toIndex, 0, movedItem);
		items = reordered;
	}

	function handleCardDragStart(sourceIndex: number): void {
		draggedIndex = sourceIndex;
	}

	function handleCardDrop(targetIndex: number): void {
		if (draggedIndex !== null && draggedIndex !== targetIndex) {
			moveSlide(draggedIndex, targetIndex);
		}
		draggedIndex = null;
		dragTargetIndex = null;
	}
</script>

<div
	class="flex flex-col gap-2.5 {className}"
	onpaste={(clipboardEvent) => void handlePasteFiles(clipboardEvent)}
>
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-2">
			<span class="text-xs font-semibold text-ink">{label}</span>
			{#if items.length > 0}
				<span class="font-mono text-[11px] text-ink-mute">({items.length} slide)</span>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			<input
				type="file"
				bind:this={fileInputElement}
				onchange={(changeEvent) => void handleFileInputChanged(changeEvent)}
				accept="image/png,image/jpeg,image/jpg,image/webp,image/avif,image/gif"
				multiple
				class="hidden"
			/>
			<Button
				type="button"
				variant="outline"
				onclick={() => fileInputElement?.click()}
				disabled={isUploading}
				class="h-8 px-2.5 text-[11px]"
			>
				{#if isUploading}
					<Spinner size={13} class="mr-1.5" />
					<span>Mengonversi...</span>
				{:else}
					<Icon name="upload" size={14} class="mr-1.5" />
					<span>Upload Multi-Gambar</span>
				{/if}
			</Button>

			<Button
				type="button"
				variant="outline"
				onclick={() => (isPickerOpen = true)}
				disabled={isUploading}
				class="h-8 px-2.5 text-[11px]"
			>
				<Icon name="perm_media" size={14} class="mr-1.5" />
				<span>Media Library</span>
			</Button>

			<Button
				type="button"
				variant="ghost"
				onclick={() => (showManualUrlBox = !showManualUrlBox)}
				class="h-8 px-2 text-[11px] text-ink-mute"
			>
				<span>+ URL</span>
			</Button>
		</div>
	</div>

	<input type="hidden" name="{name}_json" value={serializedGalleryJson} />

	{#if showManualUrlBox}
		<div class="flex items-center gap-2 border border-line bg-surface-2/40 p-2">
			<input
				type="text"
				bind:value={manualUrlInput}
				placeholder="https://... atau /uploads/..."
				class="h-8 flex-1 border border-line bg-surface px-2.5 text-xs text-ink focus:border-ink focus:outline-none"
			/>
			<Button type="button" variant="solid" onclick={addManualUrl} class="h-8 px-3 text-xs">
				Tambahkan
			</Button>
		</div>
	{/if}

	<!-- Multi-file Drop Zone -->
	<div
		role="region"
		aria-label="Area drop multi-gambar dokumentasi"
		ondragover={(dragEvent) => {
			dragEvent.preventDefault();
			isDragOver = true;
		}}
		ondragleave={() => (isDragOver = false)}
		ondrop={(dragEvent) => void handleDropFiles(dragEvent)}
		class="border border-dashed px-4 py-3 text-center transition-colors {isDragOver
			? 'border-ink bg-surface-2'
			: 'border-line-soft bg-surface-2/30'}"
	>
		{#if isUploading}
			<div class="flex items-center justify-center gap-2 text-xs text-ink">
				<Spinner size={14} />
				<span>{uploadProgressText}</span>
			</div>
		{:else}
			<p class="text-[11px] text-ink-mute">
				Seret beberapa screenshot sekaligus ke sini, tempel (Ctrl+V), atau klik Upload Multi-Gambar.
				Otomatis dikonversi ke WebP.
			</p>
		{/if}
	</div>

	{#if uploadErrorMessage}
		<div class="border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
			✕ {uploadErrorMessage}
		</div>
	{/if}

	<!-- Gallery Slides List -->
	{#if items.length > 0}
		<div class="flex flex-col gap-2.5">
			{#each items as slideItem, slideIndex (`${slideItem.url}-${slideIndex}`)}
				{@const isCurrentCover = Boolean(currentCoverUrl && currentCoverUrl === slideItem.url)}
				<div
					draggable="true"
					ondragstart={() => handleCardDragStart(slideIndex)}
					ondragover={(dragEvent) => {
						dragEvent.preventDefault();
						dragTargetIndex = slideIndex;
					}}
					ondragleave={() => {
						if (dragTargetIndex === slideIndex) {
							dragTargetIndex = null;
						}
					}}
					ondrop={(dragEvent) => {
						dragEvent.preventDefault();
						handleCardDrop(slideIndex);
					}}
					ondragend={() => {
						draggedIndex = null;
						dragTargetIndex = null;
					}}
					role="listitem"
					class="flex flex-col gap-3 border p-3 transition-colors sm:flex-row sm:items-start {dragTargetIndex ===
					slideIndex
						? 'border-ink bg-surface-2'
						: 'border-line bg-surface-2/40'}"
				>
					<!-- Drag handle & Slide Number -->
					<div class="flex items-center justify-between gap-2 sm:flex-col sm:items-center">
						<div class="flex items-center gap-1.5">
							<span
								class="cursor-grab text-ink-mute active:cursor-grabbing"
								title="Seret untuk ubah urutan"
							>
								<Icon name="drag_indicator" size={16} />
							</span>
							<span class="font-mono text-[11px] font-semibold text-ink-mute">
								#{String(slideIndex + 1).padStart(2, '0')}
							</span>
						</div>

						<!-- Accessible Up/Down Reorder Controls (WCAG 2.2 SC 2.5.7) -->
						<div class="flex items-center gap-1 sm:flex-col">
							<button
								type="button"
								disabled={slideIndex === 0}
								onclick={() => moveSlide(slideIndex, slideIndex - 1)}
								class="flex size-6 items-center justify-center border border-line bg-surface text-ink-mute transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
								title="Geser slide ke atas"
								aria-label="Geser slide {slideIndex + 1} ke atas"
							>
								<Icon name="arrow_upward" size={13} />
							</button>
							<button
								type="button"
								disabled={slideIndex === items.length - 1}
								onclick={() => moveSlide(slideIndex, slideIndex + 1)}
								class="flex size-6 items-center justify-center border border-line bg-surface text-ink-mute transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
								title="Geser slide ke bawah"
								aria-label="Geser slide {slideIndex + 1} ke bawah"
							>
								<Icon name="arrow_downward" size={13} />
							</button>
						</div>
					</div>

					<!-- Thumbnail Preview -->
					<div
						class="relative aspect-video w-full flex-shrink-0 overflow-hidden border border-line bg-surface sm:w-36"
					>
						<img
							src={slideItem.url}
							alt={slideItem.alt || `Slide ${slideIndex + 1}`}
							loading="lazy"
							class="size-full object-cover"
						/>
						{#if isCurrentCover}
							<span
								class="absolute top-1 left-1 bg-ink px-1.5 py-0.5 font-mono text-[9px] font-bold text-base uppercase"
							>
								Cover
							</span>
						{/if}
					</div>

					<!-- Metadata Fields (Caption, Alt Text, Tag) -->
					<div class="flex min-w-0 flex-1 flex-col gap-2">
						<div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
							<input
								type="text"
								value={slideItem.alt}
								oninput={(inputEvent) =>
									updateSlideField(slideIndex, 'alt', (inputEvent.target as HTMLInputElement).value)}
								placeholder="Alt text (SEO & aksesibilitas)"
								aria-label="Alt text slide {slideIndex + 1}"
								class="h-8 border border-line bg-surface px-2.5 text-xs text-ink placeholder:text-ink-mute focus:border-ink focus:outline-none sm:col-span-2"
							/>
							<input
								type="text"
								value={slideItem.tag ?? ''}
								oninput={(inputEvent) =>
									updateSlideField(slideIndex, 'tag', (inputEvent.target as HTMLInputElement).value)}
								placeholder="Tag (mis. UI, Flow)"
								aria-label="Tag slide {slideIndex + 1}"
								class="h-8 border border-line bg-surface px-2.5 font-mono text-xs text-ink placeholder:text-ink-mute focus:border-ink focus:outline-none"
							/>
						</div>

						<input
							type="text"
							value={slideItem.caption}
							oninput={(inputEvent) =>
								updateSlideField(slideIndex, 'caption', (inputEvent.target as HTMLInputElement).value)}
							placeholder="Caption penjelasan untuk client (mis. Dashboard monitoring pesanan real-time)"
							aria-label="Caption slide {slideIndex + 1}"
							class="h-8 border border-line bg-surface px-2.5 text-xs text-ink placeholder:text-ink-mute focus:border-ink focus:outline-none"
						/>

						<div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
							<span class="max-w-xs truncate font-mono text-[10px] text-ink-mute">
								{slideItem.url}
							</span>
							<div class="flex items-center gap-2">
								{#if onSetCover}
									<button
										type="button"
										onclick={() => onSetCover(slideItem.url)}
										disabled={isCurrentCover}
										class="border border-line px-2 py-1 font-mono text-[10px] uppercase transition-colors {isCurrentCover
											? 'border-ink bg-ink text-base'
											: 'bg-surface text-ink-soft hover:border-ink hover:text-ink'}"
									>
										{isCurrentCover ? 'Cover Aktif' : 'Jadikan Cover'}
									</button>
								{/if}
								<button
									type="button"
									onclick={() => removeSlide(slideIndex)}
									class="flex items-center gap-1 border border-line px-2 py-1 text-[10px] text-ink-mute transition-colors hover:border-red-500/40 hover:text-red-400"
									aria-label="Hapus slide {slideIndex + 1}"
								>
									<Icon name="delete" size={13} />
									<span>Hapus</span>
								</button>
							</div>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

<MediaLibraryPicker
	bind:open={isPickerOpen}
	multiple={true}
	title="Pilih Gambar untuk Galeri Dokumentasi"
	onselect={handleLibrarySelected}
/>
