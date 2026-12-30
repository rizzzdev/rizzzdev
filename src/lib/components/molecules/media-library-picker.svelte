<script lang="ts">
	import { untrack } from 'svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { Button, Icon, Spinner } from '$lib/components/atoms';
	import type { MediaAssetWithUsage, MediaUsageFilter } from '$lib/modules/media';
	import {
		formatBytesReadable,
		uploadImageBatch,
		type UploadBatchItemResult
	} from '$lib/features/media';

	interface MediaLibraryPickerProperties {
		open?: boolean;
		multiple?: boolean;
		title?: string;
		onselect: (assets: MediaAssetWithUsage[]) => void;
	}

	let {
		open = $bindable(false),
		multiple = false,
		title = 'Pilih dari Media Library',
		onselect
	}: MediaLibraryPickerProperties = $props();

	let assets = $state<MediaAssetWithUsage[]>([]);
	let isLoading = $state(false);
	let loadErrorMessage = $state('');
	let activeUsageFilter = $state<MediaUsageFilter>('ALL');
	let searchQuery = $state('');
	let selectedIds = $state<string[]>([]);
	let isUploading = $state(false);
	let uploadStatusMessage = $state('');
	let fileInputElement = $state<HTMLInputElement | null>(null);
	let activeFetchController: AbortController | null = null;

	const usageFilterTabs: Array<{ value: MediaUsageFilter; label: string }> = [
		{ value: 'ALL', label: 'Semua Media' },
		{ value: 'PROJECT', label: 'Dipakai Projects' },
		{ value: 'SERVICE', label: 'Dipakai Services' },
		{ value: 'BLOG', label: 'Dipakai Blogs' },
		{ value: 'UNUSED', label: 'Belum Dipakai' }
	];

	function summarizeEntityLabels(assetItem: MediaAssetWithUsage): string {
		if (assetItem.usageCount === 0) {
			return 'Siap dipakai';
		}
		const uniqueTargets: string[] = [];
		for (const usageRef of assetItem.usages) {
			const label =
				usageRef.entityType === 'PROJECT'
					? 'Projects'
					: usageRef.entityType === 'SERVICE'
						? 'Services'
						: 'Blogs';
			if (!uniqueTargets.includes(label)) {
				uniqueTargets.push(label);
			}
		}
		return uniqueTargets.join(' · ');
	}

	async function fetchMediaAssets(
		usageFilter: MediaUsageFilter = activeUsageFilter,
		queryText: string = searchQuery
	): Promise<void> {
		activeFetchController?.abort();
		const requestController = new AbortController();
		activeFetchController = requestController;

		isLoading = true;
		loadErrorMessage = '';
		try {
			const queryParams = new SvelteURLSearchParams();
			if (usageFilter !== 'ALL') {
				queryParams.set('usage', usageFilter);
			}
			if (queryText.trim()) {
				queryParams.set('q', queryText.trim());
			}
			const queryString = queryParams.toString();
			const targetUrl = queryString ? `/api/media?${queryString}` : '/api/media';
			const response = await fetch(targetUrl, { signal: requestController.signal });
			if (!response.ok) {
				throw new Error('Gagal memuat daftar media.');
			}
			const payload = (await response.json()) as { items?: MediaAssetWithUsage[] };
			if (activeFetchController === requestController) {
				assets = payload.items ?? [];
			}
		} catch (errorInstance: unknown) {
			if (errorInstance instanceof DOMException && errorInstance.name === 'AbortError') {
				return;
			}
			loadErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memuat daftar media.';
		} finally {
			if (activeFetchController === requestController) {
				isLoading = false;
			}
		}
	}

	$effect(() => {
		if (open) {
			untrack(() => {
				activeUsageFilter = 'ALL';
				searchQuery = '';
				selectedIds = [];
				uploadStatusMessage = '';
				void fetchMediaAssets('ALL', '');
			});
		}
	});

	function closePicker(): void {
		open = false;
	}

	function toggleAssetSelection(assetRecord: MediaAssetWithUsage): void {
		if (!multiple) {
			selectedIds = [assetRecord.id];
			return;
		}
		if (selectedIds.includes(assetRecord.id)) {
			selectedIds = selectedIds.filter((itemId) => itemId !== assetRecord.id);
		} else {
			selectedIds = [...selectedIds, assetRecord.id];
		}
	}

	function confirmSelection(): void {
		const selectedAssets = assets.filter((assetItem) => selectedIds.includes(assetItem.id));
		if (selectedAssets.length === 0) {
			return;
		}
		onselect(selectedAssets);
		open = false;
	}

	async function handleFilesUpload(fileList: FileList | null): Promise<void> {
		if (!fileList || fileList.length === 0) {
			return;
		}
		const targetFiles = Array.from(fileList);
		isUploading = true;
		uploadStatusMessage = `Mengonversi ${targetFiles.length} gambar ke WebP...`;

		const batchResults: UploadBatchItemResult[] = await uploadImageBatch(targetFiles, {
			concurrency: 2
		});

		const uploadedAssets = batchResults
			.filter((batchItem) => batchItem.status === 'success' && batchItem.result?.asset)
			.map((batchItem) => batchItem.result!.asset!);
		const deduplicatedCount = batchResults.filter(
			(batchItem) => batchItem.status === 'success' && batchItem.result?.deduplicated
		).length;
		const failedResults = batchResults.filter((batchItem) => batchItem.status === 'error');

		if (uploadedAssets.length > 0) {
			await fetchMediaAssets();
			const uploadedIds = uploadedAssets.map((uploadedItem) => uploadedItem.id);
			if (multiple) {
				selectedIds = Array.from(new Set([...selectedIds, ...uploadedIds]));
			} else {
				selectedIds = [uploadedIds[0]];
			}
		}

		if (failedResults.length > 0) {
			uploadStatusMessage = `${uploadedAssets.length} berhasil, ${failedResults.length} gagal: ${failedResults[0]?.errorMessage ?? 'Error'}`;
		} else if (deduplicatedCount > 0) {
			uploadStatusMessage = `${uploadedAssets.length} diproses (${deduplicatedCount} memakai aset identik yang sudah ada).`;
		} else {
			uploadStatusMessage = `${uploadedAssets.length} gambar WebP berhasil diunggah.`;
		}

		isUploading = false;
		if (fileInputElement) {
			fileInputElement.value = '';
		}
	}

	function handleWindowKeydown(keyboardEvent: KeyboardEvent): void {
		if (open && keyboardEvent.key === 'Escape') {
			keyboardEvent.stopPropagation();
			closePicker();
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#if open}
	<div
		class="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
		role="dialog"
		aria-modal="true"
		aria-label={title}
	>
		<div
			class="card flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden border border-line bg-surface shadow-2xl"
		>
			<!-- Header -->
			<div class="flex items-center justify-between border-b border-line px-5 py-4">
				<div>
					<h3 class="text-base font-bold text-ink">{title}</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Satu pustaka media bersama untuk Projects, Services, dan Blogs — upload sekali, pakai di mana saja.
					</p>
				</div>
				<button
					type="button"
					onclick={closePicker}
					class="p-1.5 text-ink-mute transition-colors hover:text-ink"
					aria-label="Tutup media library"
				>
					<Icon name="close" size={18} />
				</button>
			</div>

			<!-- Filter & Upload Toolbar -->
			<div
				class="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft bg-surface-2/40 px-5 py-3"
			>
				<div class="flex flex-wrap items-center gap-1.5">
					{#each usageFilterTabs as usageTab (usageTab.value)}
						<button
							type="button"
							onclick={() => {
								activeUsageFilter = usageTab.value;
								void fetchMediaAssets(usageTab.value, searchQuery);
							}}
							class="px-2.5 py-1 text-xs font-medium transition-colors {activeUsageFilter ===
							usageTab.value
								? 'bg-ink font-semibold text-base'
								: 'border border-line bg-surface text-ink-mute hover:text-ink'}"
						>
							{usageTab.label}
						</button>
					{/each}
				</div>

				<div class="flex flex-1 items-center justify-end gap-2">
					<input
						type="search"
						bind:value={searchQuery}
						oninput={() => void fetchMediaAssets()}
						placeholder="Cari nama / alt..."
						class="h-8 w-full max-w-xs border border-line bg-surface px-3 text-xs text-ink placeholder:text-ink-mute focus:border-ink focus:outline-none"
					/>
					<input
						type="file"
						bind:this={fileInputElement}
						onchange={(changeEvent) =>
							void handleFilesUpload((changeEvent.target as HTMLInputElement).files)}
						accept="image/png,image/jpeg,image/jpg,image/webp,image/avif,image/gif"
						{multiple}
						class="hidden"
					/>
					<Button
						type="button"
						variant="outline"
						onclick={() => fileInputElement?.click()}
						disabled={isUploading}
						class="h-8 flex-shrink-0 px-3 text-xs"
					>
						{#if isUploading}
							<Spinner size={14} class="mr-1.5" />
							<span>Mengonversi...</span>
						{:else}
							<Icon name="upload" size={14} class="mr-1.5" />
							<span>Upload Baru</span>
						{/if}
					</Button>
				</div>
			</div>

			{#if uploadStatusMessage}
				<div class="border-b border-line-soft bg-surface-2/60 px-5 py-2 text-xs text-ink-soft">
					{uploadStatusMessage}
				</div>
			{/if}

			<!-- Grid Body -->
			<div class="flex-1 overflow-y-auto p-5">
				{#if isLoading}
					<div class="flex h-48 items-center justify-center gap-2 text-xs text-ink-mute">
						<Spinner size={18} />
						<span>Memuat aset media...</span>
					</div>
				{:else if loadErrorMessage}
					<div class="border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-400">
						✕ {loadErrorMessage}
					</div>
				{:else if assets.length === 0}
					<div
						class="flex h-48 flex-col items-center justify-center gap-2 border border-dashed border-line-soft text-center"
					>
						<Icon name="perm_media" size={28} class="text-ink-faint" />
						<p class="text-xs text-ink-mute">
							Belum ada gambar yang cocok. Klik "Upload Baru" atau ubah filter di atas.
						</p>
					</div>
				{:else}
					<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
						{#each assets as assetItem (assetItem.id)}
							{@const isSelected = selectedIds.includes(assetItem.id)}
							<button
								type="button"
								onclick={() => toggleAssetSelection(assetItem)}
								ondblclick={() => {
									if (!multiple) {
										selectedIds = [assetItem.id];
										confirmSelection();
									}
								}}
								class="group relative flex flex-col overflow-hidden border text-left transition-all {isSelected
									? 'border-ink ring-1 ring-ink'
									: 'border-line hover:border-line-strong'}"
							>
								<div class="relative aspect-video w-full overflow-hidden bg-surface-2">
									<img
										src={assetItem.url}
										alt={assetItem.defaultAlt || assetItem.filename}
										loading="lazy"
										class="size-full object-cover transition-transform duration-300 group-hover:scale-105"
									/>
									<span
										class="absolute bottom-1.5 left-1.5 bg-black/75 px-1.5 py-0.5 font-mono text-[9px] text-white"
									>
										{summarizeEntityLabels(assetItem)}
									</span>
									{#if isSelected}
										<span
											class="absolute top-2 right-2 flex size-5 items-center justify-center bg-ink text-base"
										>
											<Icon name="check" size={14} />
										</span>
									{/if}
								</div>
								<div class="flex flex-col gap-0.5 bg-surface p-2">
									<span class="truncate text-[11px] font-medium text-ink">
										{assetItem.defaultAlt || assetItem.filename}
									</span>
									<span class="font-mono text-[10px] text-ink-mute">
										{assetItem.width}×{assetItem.height} · {formatBytesReadable(assetItem.sizeBytes)}
									</span>
								</div>
							</button>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Footer -->
			<div class="flex items-center justify-between border-t border-line bg-surface px-5 py-3.5">
				<span class="font-mono text-xs text-ink-mute">
					{selectedIds.length} dipilih
				</span>
				<div class="flex items-center gap-2">
					<Button type="button" variant="outline" onclick={closePicker}>Batal</Button>
					<Button
						type="button"
						variant="solid"
						disabled={selectedIds.length === 0}
						onclick={confirmSelection}
					>
						Gunakan Gambar ({selectedIds.length})
					</Button>
				</div>
			</div>
		</div>
	</div>
{/if}
