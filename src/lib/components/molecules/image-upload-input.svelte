<script lang="ts">
	import { Button, Icon, Spinner } from '$lib/components/atoms';
	import type { MediaAssetWithUsage } from '$lib/modules/media';
	import {
		calculateCompressionSavingsPercent,
		formatBytesReadable,
		uploadImageFile,
		type UploadedMediaResponse
	} from '$lib/features/media';
	import MediaLibraryPicker from './media-library-picker.svelte';

	interface ImageUploadInputProperties {
		id?: string;
		name?: string;
		value?: string;
		label?: string;
		placeholder?: string;
		required?: boolean;
		class?: string;
		onuploaded?: (payload: UploadedMediaResponse) => void;
	}

	let {
		id = 'thumbnailUrl',
		name = 'thumbnailUrl',
		value = $bindable(''),
		label = 'Gambar Thumbnail',
		placeholder = 'https://... atau drop/paste/upload gambar',
		required = false,
		class: className = '',
		onuploaded
	}: ImageUploadInputProperties = $props();

	let fileInputElement = $state<HTMLInputElement | null>(null);
	let isUploading = $state(false);
	let isDragOver = $state(false);
	let isPickerOpen = $state(false);
	let uploadErrorMessage = $state('');
	let isImageLoadFailed = $state(false);
	let localPreviewUrl = $state('');
	let lastFailedFile = $state<File | null>(null);
	let optimizationNote = $state('');

	const activePreviewUrl = $derived(localPreviewUrl || value);

	function revokeLocalPreview(): void {
		if (localPreviewUrl) {
			URL.revokeObjectURL(localPreviewUrl);
			localPreviewUrl = '';
		}
	}

	function openFilePicker(): void {
		fileInputElement?.click();
	}

	async function processUpload(selectedFile: File): Promise<void> {
		revokeLocalPreview();
		localPreviewUrl = URL.createObjectURL(selectedFile);
		isUploading = true;
		uploadErrorMessage = '';
		isImageLoadFailed = false;
		lastFailedFile = null;
		optimizationNote = '';

		try {
			const uploadResult = await uploadImageFile(selectedFile);
			value = uploadResult.url;
			const savedPercent = calculateCompressionSavingsPercent(
				uploadResult.originalSizeBytes,
				uploadResult.sizeBytes
			);
			const dimensionNote =
				uploadResult.width > 0 ? `${uploadResult.width}×${uploadResult.height} · ` : '';
			const savingsSuffix = savedPercent > 0 ? ` (-${savedPercent}%)` : '';
			const dedupSuffix = uploadResult.deduplicated ? ' · Aset identik dipakai ulang' : '';
			optimizationNote = `${dimensionNote}${formatBytesReadable(uploadResult.sizeBytes)} WebP${savingsSuffix}${dedupSuffix}`;
			onuploaded?.(uploadResult);
		} catch (errorInstance: unknown) {
			lastFailedFile = selectedFile;
			uploadErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal mengunggah gambar.';
		} finally {
			isUploading = false;
			revokeLocalPreview();
			if (fileInputElement) {
				fileInputElement.value = '';
			}
		}
	}

	async function handleFileSelected(changeEvent: Event): Promise<void> {
		const targetInput = changeEvent.target as HTMLInputElement;
		const selectedFile = targetInput.files?.[0];
		if (!selectedFile) {
			return;
		}
		await processUpload(selectedFile);
	}

	async function handleDrop(dragEvent: DragEvent): Promise<void> {
		dragEvent.preventDefault();
		isDragOver = false;
		const droppedFile = dragEvent.dataTransfer?.files?.[0];
		if (droppedFile && droppedFile.type.startsWith('image/')) {
			await processUpload(droppedFile);
		}
	}

	async function handlePaste(clipboardEvent: ClipboardEvent): Promise<void> {
		const clipboardItems = clipboardEvent.clipboardData?.items;
		if (!clipboardItems) {
			return;
		}
		for (const clipboardItem of Array.from(clipboardItems)) {
			if (clipboardItem.type.startsWith('image/')) {
				const pastedFile = clipboardItem.getAsFile();
				if (pastedFile) {
					clipboardEvent.preventDefault();
					await processUpload(pastedFile);
					return;
				}
			}
		}
	}

	function handleLibrarySelected(selectedAssets: MediaAssetWithUsage[]): void {
		const chosenAsset = selectedAssets[0];
		if (!chosenAsset) {
			return;
		}
		value = chosenAsset.url;
		isImageLoadFailed = false;
		uploadErrorMessage = '';
		optimizationNote =
			chosenAsset.width > 0
				? `${chosenAsset.width}×${chosenAsset.height} · ${formatBytesReadable(chosenAsset.sizeBytes)} WebP`
				: '';
	}

	function clearImage(): void {
		revokeLocalPreview();
		value = '';
		isImageLoadFailed = false;
		uploadErrorMessage = '';
		optimizationNote = '';
		lastFailedFile = null;
	}
</script>

<div
	class="flex flex-col gap-2 {className}"
	onpaste={(clipboardEvent) => void handlePaste(clipboardEvent)}
>
	<div class="flex items-center justify-between gap-2">
		<label for={id} class="text-xs font-semibold text-ink">
			{label}
			{#if required}
				<span class="text-red-400">*</span>
			{/if}
		</label>
		<span class="text-[11px] text-ink-mute">Auto-WebP · Drop, Paste (Ctrl+V), atau Pilih</span>
	</div>

	<!-- Input row with URL field, Upload, and Media Library Picker -->
	<div class="flex flex-wrap items-center gap-2">
		<input
			type="file"
			bind:this={fileInputElement}
			onchange={(changeEvent) => void handleFileSelected(changeEvent)}
			accept="image/png,image/jpeg,image/jpg,image/webp,image/avif,image/gif"
			class="hidden"
			aria-hidden="true"
		/>

		<div class="relative min-w-[12rem] flex-1">
			<input
				type="text"
				{id}
				{name}
				bind:value
				{placeholder}
				{required}
				oninput={() => {
					isImageLoadFailed = false;
					optimizationNote = '';
				}}
				class="w-full border border-line bg-surface py-2 pr-8 pl-3 text-xs text-ink placeholder:text-ink-mute transition-colors focus:border-ink focus:ring-1 focus:ring-ink focus:outline-none"
			/>
			{#if value}
				<button
					type="button"
					onclick={clearImage}
					class="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-mute hover:text-ink"
					title="Hapus tautan gambar"
					aria-label="Hapus tautan gambar"
				>
					<Icon name="close" size={14} />
				</button>
			{/if}
		</div>

		<Button
			type="button"
			variant="outline"
			onclick={openFilePicker}
			disabled={isUploading}
			class="h-9 flex-shrink-0 px-3 text-xs"
		>
			{#if isUploading}
				<Spinner size={14} class="mr-1.5" />
				<span>Mengonversi...</span>
			{:else}
				<Icon name="upload" size={16} class="mr-1.5" />
				<span>Upload</span>
			{/if}
		</Button>

		<Button
			type="button"
			variant="outline"
			onclick={() => (isPickerOpen = true)}
			disabled={isUploading}
			class="h-9 flex-shrink-0 px-3 text-xs"
			ariaLabel="Pilih gambar dari Media Library"
		>
			<Icon name="perm_media" size={15} class="mr-1.5" />
			<span>Library</span>
		</Button>
	</div>

	<!-- Drop Zone + Visual Image Live Preview Box -->
	<div
		role="region"
		aria-label="Area drag and drop gambar"
		ondragover={(dragEvent) => {
			dragEvent.preventDefault();
			isDragOver = true;
		}}
		ondragleave={() => (isDragOver = false)}
		ondrop={(dragEvent) => void handleDrop(dragEvent)}
		class="relative border transition-colors {isDragOver
			? 'border-ink bg-surface-2'
			: activePreviewUrl
				? 'border-line-soft bg-surface-2/60'
				: 'border-dashed border-line-soft bg-surface-2/30'}"
	>
		{#if activePreviewUrl}
			<div class="flex items-center gap-3 p-2.5">
				<div
					class="relative flex size-16 flex-shrink-0 items-center justify-center overflow-hidden border border-line bg-surface"
				>
					{#if isImageLoadFailed}
						<div class="flex flex-col items-center justify-center text-ink-mute">
							<Icon name="broken_image" size={20} />
							<span class="text-[9px]">Gagal</span>
						</div>
					{:else}
						<img
							src={activePreviewUrl}
							alt="Preview thumbnail"
							class="size-full object-cover"
							onerror={() => (isImageLoadFailed = true)}
						/>
					{/if}
					{#if isUploading}
						<div class="absolute inset-0 flex items-center justify-center bg-black/60">
							<Spinner size={16} />
						</div>
					{/if}
				</div>

				<div class="flex min-w-0 flex-1 flex-col gap-0.5">
					<span class="text-xs font-medium text-ink">
						{isUploading ? 'Mengonversi ke WebP...' : 'Preview Gambar Aktif'}
					</span>
					<span class="truncate font-mono text-[11px] text-ink-mute">{value || 'Memproses file...'}</span>
					{#if optimizationNote}
						<span class="font-mono text-[10px] text-emerald-400">✓ {optimizationNote}</span>
					{/if}
				</div>

				<button
					type="button"
					onclick={clearImage}
					class="p-1 text-ink-mute transition-colors hover:bg-surface hover:text-red-400"
					title="Hapus gambar"
					aria-label="Hapus gambar"
				>
					<Icon name="delete" size={16} />
				</button>
			</div>
		{:else}
			<button
				type="button"
				onclick={openFilePicker}
				class="flex w-full items-center justify-center gap-2 px-3 py-3 text-xs text-ink-mute transition-colors hover:text-ink"
			>
				<Icon name="add_photo_alternate" size={16} />
				<span>
					{isDragOver
						? 'Lepaskan gambar di sini untuk konversi WebP'
						: 'Seret gambar ke sini, tempel (Ctrl+V), atau klik untuk upload'}
				</span>
			</button>
		{/if}
	</div>

	<!-- Upload Error Alert with Retry -->
	{#if uploadErrorMessage}
		<div class="flex items-center justify-between gap-2 text-xs text-red-400">
			<span>✕ {uploadErrorMessage}</span>
			{#if lastFailedFile}
				<button
					type="button"
					onclick={() => lastFailedFile && void processUpload(lastFailedFile)}
					class="underline hover:text-red-300"
				>
					Coba lagi
				</button>
			{/if}
		</div>
	{/if}
</div>

<MediaLibraryPicker
	bind:open={isPickerOpen}
	multiple={false}
	onselect={handleLibrarySelected}
/>
