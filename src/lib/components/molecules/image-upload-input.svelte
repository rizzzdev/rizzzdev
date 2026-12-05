<script lang="ts">
	import { Button, Icon, Spinner } from '$lib/components/atoms';

	interface ImageUploadInputProperties {
		id?: string;
		name?: string;
		value?: string;
		label?: string;
		placeholder?: string;
		required?: boolean;
		class?: string;
	}

	let {
		id = 'thumbnailUrl',
		name = 'thumbnailUrl',
		value = $bindable(''),
		label = 'Gambar Thumbnail',
		placeholder = 'https://... atau klik Upload',
		required = false,
		class: className = ''
	}: ImageUploadInputProperties = $props();

	let fileInputElement = $state<HTMLInputElement | null>(null);
	let isUploading = $state(false);
	let uploadErrorMessage = $state('');
	let isImageLoadFailed = $state(false);

	function openFilePicker(): void {
		if (fileInputElement) {
			fileInputElement.click();
		}
	}

	async function handleFileSelected(event: Event): Promise<void> {
		const target = event.target as HTMLInputElement;
		const selectedFile = target.files?.[0];
		if (!selectedFile) {
			return;
		}

		isUploading = true;
		uploadErrorMessage = '';
		isImageLoadFailed = false;

		try {
			const uploadFormData = new FormData();
			uploadFormData.append('file', selectedFile);

			const uploadResponse = await fetch('/api/uploads', {
				method: 'POST',
				body: uploadFormData
			});

			if (!uploadResponse.ok) {
				const errorResult = await uploadResponse.json().catch(() => ({}));
				throw new Error(errorResult.message || 'Gagal mengunggah file.');
			}

			const uploadSuccessResult = await uploadResponse.json();
			value = uploadSuccessResult.url;
		} catch (errorInstance: unknown) {
			uploadErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal mengunggah gambar.';
		} finally {
			isUploading = false;
			if (fileInputElement) {
				fileInputElement.value = '';
			}
		}
	}

	function clearImage(): void {
		value = '';
		isImageLoadFailed = false;
		uploadErrorMessage = '';
	}
</script>

<div class="flex flex-col gap-2 {className}">
	<div class="flex items-center justify-between">
		<label for={id} class="text-xs font-semibold text-ink">
			{label}
			{#if required}
				<span class="text-red-400">*</span>
			{/if}
		</label>
		<span class="text-[11px] text-ink-mute">URL eksternal atau upload file</span>
	</div>

	<!-- Input row with URL field and Upload button -->
	<div class="flex items-center gap-2">
		<input
			type="file"
			bind:this={fileInputElement}
			onchange={handleFileSelected}
			accept="image/png,image/jpeg,image/jpg,image/webp,image/avif,image/gif"
			class="hidden"
			aria-hidden="true"
		/>

		<div class="relative flex-1">
			<input
				type="text"
				{id}
				{name}
				bind:value
				{placeholder}
				{required}
				oninput={() => (isImageLoadFailed = false)}
				class="w-full border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-mute transition-colors focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
			/>
			{#if value}
				<button
					type="button"
					onclick={clearImage}
					class="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-mute hover:text-ink"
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
				<span>Mengunggah...</span>
			{:else}
				<Icon name="upload" size={16} class="mr-1.5" />
				<span>Upload</span>
			{/if}
		</Button>
	</div>

	<!-- Upload Error Alert -->
	{#if uploadErrorMessage}
		<p class="text-xs text-red-400">✕ {uploadErrorMessage}</p>
	{/if}

	<!-- Visual Image Live Preview Box -->
	{#if value}
		<div
			class="relative mt-1 flex items-center gap-3 border border-line-soft bg-surface-2/60 p-2.5"
		>
			<div
				class="relative flex size-14 flex-shrink-0 items-center justify-center overflow-hidden border border-line bg-surface"
			>
				{#if isImageLoadFailed}
					<div class="flex flex-col items-center justify-center text-ink-mute">
						<Icon name="broken_image" size={20} />
						<span class="text-[9px]">Gagal</span>
					</div>
				{:else}
					<img
						src={value}
						alt="Preview thumbnail"
						class="size-full object-cover"
						onerror={() => (isImageLoadFailed = true)}
					/>
				{/if}
			</div>

			<div class="flex min-w-0 flex-1 flex-col">
				<span class="text-xs font-medium text-ink">Preview Gambar Aktif</span>
				<span class="truncate font-mono text-[11px] text-ink-mute">{value}</span>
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
	{/if}
</div>
