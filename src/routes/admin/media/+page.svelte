<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import type { MediaAssetWithUsage } from '$lib/modules/media';
	import {
		formatBytesReadable,
		uploadImageBatch,
		type UploadBatchItemResult
	} from '$lib/features/media';
	import {
		BulkActionBar,
		PaginationControl,
		createBulkSelection,
		executeBulkDeleteRequest,
		requestConfirm
	} from '$lib/components/molecules';
	import { Badge, Button, Icon, Spinner, TriStateCheckbox } from '$lib/components/atoms';

	interface PageProperties {
		data: PageData;
	}

	let { data }: PageProperties = $props();

	let isUploading = $state(false);
	let isSyncing = $state(false);
	let isDragOver = $state(false);
	let feedbackMessage = $state('');
	let feedbackType = $state<'success' | 'error'>('success');
	let copiedAssetId = $state<string | null>(null);
	let editingAsset = $state<MediaAssetWithUsage | null>(null);
	let editAltValue = $state('');
	let isSavingEdit = $state(false);
	let deletingId = $state<string | null>(null);
	let fileInputElement = $state<HTMLInputElement | null>(null);

	let currentPage = $state(1);
	const pageSize = 12;
	const totalPages = $derived(Math.max(1, Math.ceil(data.assets.length / pageSize)));
	const paginatedAssets = $derived(
		data.assets.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);
	const visibleAssetIds = $derived(paginatedAssets.map((assetItem) => assetItem.id));
	const selection = createBulkSelection();
	let isBulkDeleting = $state(false);

	$effect(() => {
		void data.currentUsage;
		void data.searchQuery;
		currentPage = 1;
		selection.clear();
	});

	$effect(() => {
		if (currentPage > totalPages) {
			currentPage = totalPages;
		}
	});

	async function handleBulkDeleteMedia(): Promise<void> {
		if (selection.count === 0) return;

		const confirmed = await requestConfirm({
			title: `Hapus ${selection.count} aset media?`,
			message: `${selection.count} media terpilih akan di-soft delete di database dan file fisiknya dihapus dari server.`,
			confirmLabel: 'Hapus',
			cancelLabel: 'Batal'
		});
		if (!confirmed) return;

		isBulkDeleting = true;
		try {
			let result = await executeBulkDeleteRequest('/api/admin/media/bulk-delete', {
				ids: selection.selectedIds,
				force: false
			});

			if (!result.ok && result.status === 409 && result.code === 'MEDIA_IN_USE') {
				const blockedList = result.blockedAssets ?? [];
				const previewNames = blockedList
					.slice(0, 3)
					.map((item) => `${item.filename} (${item.usages.join(', ')})`)
					.join('; ');
				const forceConfirmed = await requestConfirm({
					title: `${blockedList.length} media sedang dipakai di konten`,
					message: `Media berikut masih terhubung ke konten aktif: ${previewNames}. Tetap hapus paksa beserta file fisiknya?`,
					confirmLabel: 'Tetap Hapus Paksa',
					cancelLabel: 'Batal'
				});
				if (!forceConfirmed) {
					return;
				}
				result = await executeBulkDeleteRequest('/api/admin/media/bulk-delete', {
					ids: selection.selectedIds,
					force: true
				});
			}

			if (!result.ok) {
				throw new Error(result.message || 'Gagal menghapus media terpilih.');
			}

			feedbackType = 'success';
			feedbackMessage = `${result.deletedCount ?? selection.count} aset media berhasil di-soft delete dan file fisiknya dihapus.`;
			selection.clear();
			await invalidateAll();
		} catch (errorInstance: unknown) {
			feedbackType = 'error';
			feedbackMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus media terpilih.';
		} finally {
			isBulkDeleting = false;
		}
	}

	function getUsageBadges(assetItem: MediaAssetWithUsage): string[] {
		const badges: string[] = [];
		for (const usageRef of assetItem.usages) {
			const label =
				usageRef.entityType === 'PROJECT'
					? 'Projects'
					: usageRef.entityType === 'SERVICE'
						? 'Services'
						: 'Blogs';
			if (!badges.includes(label)) {
				badges.push(label);
			}
		}
		return badges;
	}

	async function handleBatchUpload(fileList: FileList | null): Promise<void> {
		if (!fileList || fileList.length === 0) {
			return;
		}
		const targetFiles = Array.from(fileList);
		isUploading = true;
		feedbackMessage = `Mengonversi ${targetFiles.length} file ke WebP...`;
		feedbackType = 'success';

		const results: UploadBatchItemResult[] = await uploadImageBatch(targetFiles, {
			concurrency: 2
		});

		const successCount = results.filter((itemResult) => itemResult.status === 'success').length;
		const deduplicatedCount = results.filter(
			(itemResult) => itemResult.status === 'success' && itemResult.result?.deduplicated
		).length;
		const failedItems = results.filter((itemResult) => itemResult.status === 'error');

		if (failedItems.length > 0) {
			feedbackType = 'error';
			feedbackMessage = `${successCount} berhasil, ${failedItems.length} gagal: ${failedItems[0]?.errorMessage ?? 'Upload error'}`;
		} else if (deduplicatedCount > 0) {
			feedbackType = 'success';
			feedbackMessage = `${successCount} gambar diproses (${deduplicatedCount} memakai aset identik yang sudah ada — bebas duplikat).`;
		} else {
			feedbackType = 'success';
			feedbackMessage = `${successCount} gambar berhasil dikonversi ke WebP dan siap dipakai di Projects, Services, maupun Blogs.`;
		}

		isUploading = false;
		if (fileInputElement) {
			fileInputElement.value = '';
		}
		await invalidateAll();
	}

	async function handleSyncUploadsFolder(): Promise<void> {
		isSyncing = true;
		try {
			const response = await fetch('/api/media/sync', { method: 'POST' });
			const payload = (await response.json()) as { importedCount?: number };
			feedbackType = 'success';
			feedbackMessage =
				payload.importedCount && payload.importedCount > 0
					? `${payload.importedCount} file dari folder uploads berhasil disinkronkan.`
					: 'Semua file di folder uploads sudah terdaftar di Media Library.';
			await invalidateAll();
		} catch {
			feedbackType = 'error';
			feedbackMessage = 'Gagal menyinkronkan folder uploads.';
		} finally {
			isSyncing = false;
		}
	}

	async function copyAssetUrl(assetItem: MediaAssetWithUsage): Promise<void> {
		if (typeof navigator === 'undefined' || !navigator.clipboard) {
			return;
		}
		const absoluteUrl =
			assetItem.url.startsWith('http://') || assetItem.url.startsWith('https://')
				? assetItem.url
				: typeof window !== 'undefined'
					? new URL(assetItem.url, window.location.origin).href
					: assetItem.url;
		await navigator.clipboard.writeText(absoluteUrl);
		copiedAssetId = assetItem.id;
		setTimeout(() => {
			if (copiedAssetId === assetItem.id) {
				copiedAssetId = null;
			}
		}, 1800);
	}

	function openEditModal(assetItem: MediaAssetWithUsage): void {
		editingAsset = assetItem;
		editAltValue = assetItem.defaultAlt;
	}

	async function saveAssetMetadata(): Promise<void> {
		if (!editingAsset) {
			return;
		}
		isSavingEdit = true;
		try {
			const response = await fetch(`/api/media/${editingAsset.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					defaultAlt: editAltValue.trim()
				})
			});
			if (!response.ok) {
				const errorPayload = (await response.json().catch(() => ({}))) as { message?: string };
				throw new Error(errorPayload.message || 'Gagal memperbarui metadata.');
			}
			editingAsset = null;
			feedbackType = 'success';
			feedbackMessage = 'Alt text media berhasil diperbarui.';
			await invalidateAll();
		} catch (errorInstance: unknown) {
			feedbackType = 'error';
			feedbackMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui metadata.';
		} finally {
			isSavingEdit = false;
		}
	}

	async function handleDeleteAsset(assetItem: MediaAssetWithUsage): Promise<void> {
		let forceDelete = false;
		if (assetItem.usageCount > 0) {
			const usageNames = assetItem.usages.map((usageItem) => usageItem.title).join(', ');
			const confirmed =
				typeof window !== 'undefined' &&
				window.confirm(
					`Gambar ini sedang dipakai di ${assetItem.usageCount} konten (${usageNames}). Tetap hapus permanen?`
				);
			if (!confirmed) {
				return;
			}
			forceDelete = true;
		}

		deletingId = assetItem.id;
		try {
			const targetUrl = forceDelete
				? `/api/media/${assetItem.id}?force=true`
				: `/api/media/${assetItem.id}`;
			const response = await fetch(targetUrl, { method: 'DELETE' });
			if (!response.ok) {
				const errorPayload = (await response.json().catch(() => ({}))) as { message?: string };
				throw new Error(errorPayload.message || 'Gagal menghapus media.');
			}
			feedbackType = 'success';
			feedbackMessage = `Gambar ${assetItem.filename} berhasil dihapus.`;
			await invalidateAll();
		} catch (errorInstance: unknown) {
			feedbackType = 'error';
			feedbackMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus gambar.';
		} finally {
			deletingId = null;
		}
	}
</script>

<svelte:head>
	<title>Media Library CMS — rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-ink">Shared Media Library</h1>
			<p class="mt-1 text-xs text-ink-mute">
				Upload sekali dan gunakan ulang di Projects, Services, maupun Blogs. Otomatis konversi WebP +
				anti-duplikat SHA-256. Total:
				<span class="font-mono text-ink">{formatBytesReadable(data.totalSizeBytes)}</span>
			</p>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<Button
				variant="outline"
				onclick={() => void handleSyncUploadsFolder()}
				disabled={isSyncing}
				class="h-9 px-3 text-xs"
			>
				{#if isSyncing}
					<Spinner size={14} class="mr-1.5" />
					<span>Menyinkronkan...</span>
				{:else}
					<Icon name="sync" size={16} class="mr-1.5" />
					<span>Sync Folder Uploads</span>
				{/if}
			</Button>

			<input
				type="file"
				bind:this={fileInputElement}
				onchange={(changeEvent) =>
					void handleBatchUpload((changeEvent.target as HTMLInputElement).files)}
				accept="image/png,image/jpeg,image/jpg,image/webp,image/avif,image/gif"
				multiple
				class="hidden"
			/>

			<Button
				variant="solid"
				onclick={() => fileInputElement?.click()}
				disabled={isUploading}
				class="h-9 px-4 text-xs font-semibold"
			>
				{#if isUploading}
					<Spinner size={14} class="mr-1.5" />
					<span>Mengonversi...</span>
				{:else}
					<Icon name="upload" size={16} class="mr-1.5" />
					<span>Upload Gambar</span>
				{/if}
			</Button>
		</div>
	</div>

	<!-- Batch Drag & Drop Upload Zone -->
	<div
		role="region"
		aria-label="Area upload batch media"
		ondragover={(dragEvent) => {
			dragEvent.preventDefault();
			isDragOver = true;
		}}
		ondragleave={() => (isDragOver = false)}
		ondrop={(dragEvent) => {
			dragEvent.preventDefault();
			isDragOver = false;
			void handleBatchUpload(dragEvent.dataTransfer?.files ?? null);
		}}
		class="flex flex-col items-center justify-center gap-2 border border-dashed p-5 text-center transition-colors {isDragOver
			? 'border-ink bg-surface-2'
			: 'border-line-soft bg-surface-2/30'}"
	>
		<Icon name="cloud_upload" size={24} class="text-ink-mute" />
		<p class="text-xs text-ink-mute">
			Seret banyak file PNG, JPEG, WebP, AVIF, atau GIF ke sini — seluruh gambar tersedia untuk
			semua halaman CMS tanpa perlu upload ulang.
		</p>
	</div>

	<!-- Dynamic Usage Filter Tabs -->
	<div class="flex flex-wrap items-center justify-between gap-4 border-b border-line/60 pb-3">
		<div class="flex flex-wrap items-center gap-2">
			<span class="text-xs font-medium text-ink-mute">Pemakaian:</span>
			<a
				href={resolve('/admin/media')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentUsage === 'ALL'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Semua ({data.usageCounts.all})
			</a>
			<a
				href={resolve('/admin/media?usage=PROJECT')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentUsage === 'PROJECT'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Dipakai di Projects ({data.usageCounts.project})
			</a>
			<a
				href={resolve('/admin/media?usage=SERVICE')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentUsage === 'SERVICE'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Dipakai di Services ({data.usageCounts.service})
			</a>
			<a
				href={resolve('/admin/media?usage=BLOG')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentUsage === 'BLOG'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Dipakai di Blogs ({data.usageCounts.blog})
			</a>
			<a
				href={resolve('/admin/media?usage=UNUSED')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentUsage === 'UNUSED'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Belum Dipakai ({data.usageCounts.unused})
			</a>
		</div>
	</div>

	{#if feedbackMessage}
		<div
			class="border p-3 text-xs {feedbackType === 'error'
				? 'border-red-500/30 bg-red-500/10 text-red-400'
				: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'}"
		>
			{feedbackMessage}
		</div>
	{/if}

	{#if data.assets.length > 0}
		<div class="flex flex-wrap items-center justify-between gap-3 border border-line/60 bg-surface px-4 py-2.5">
			<div class="flex items-center gap-2.5">
				<TriStateCheckbox
					checked={selection.isAllVisibleSelected(visibleAssetIds)}
					indeterminate={selection.isSomeVisibleSelected(visibleAssetIds)}
					ariaLabel="Pilih semua media di halaman ini"
					onchange={() => selection.toggleAllVisible(visibleAssetIds)}
				/>
				<span class="text-xs font-medium text-ink-mute">
					{#if selection.isAllVisibleSelected(visibleAssetIds)}
						Semua media ({visibleAssetIds.length}) terpilih
					{:else if selection.isSomeVisibleSelected(visibleAssetIds)}
						{selection.count} dari {visibleAssetIds.length} media terpilih
					{:else}
						Pilih semua media di halaman ini ({visibleAssetIds.length})
					{/if}
				</span>
			</div>
		</div>
	{/if}

	<BulkActionBar
		selectedCount={selection.count}
		isDeleting={isBulkDeleting}
		itemLabel="aset media"
		ondelete={() => void handleBulkDeleteMedia()}
		onclear={() => selection.clear()}
	/>

	<!-- Media Grid -->
	{#if data.assets.length === 0}
		<div
			class="flex flex-col items-center justify-center gap-2 border border-dashed border-line-soft bg-surface-2/20 p-12 text-center"
		>
			<Icon name="perm_media" size={32} class="text-ink-faint" />
			<p class="text-sm font-medium text-ink">Belum ada aset media</p>
			<p class="text-xs text-ink-mute">
				Unggah gambar dari tombol di atas atau klik "Sync Folder Uploads" untuk mengindeks file lama.
			</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
			{#each paginatedAssets as assetItem (assetItem.id)}
				{@const usageBadges = getUsageBadges(assetItem)}
				{@const isSelected = selection.has(assetItem.id)}
				<article
					class="card flex flex-col overflow-hidden border bg-surface transition-colors {isSelected
						? 'border-ink ring-1 ring-ink'
						: 'border-line'}"
				>
					<div class="group relative aspect-video w-full overflow-hidden bg-surface-2">
						<img
							src={assetItem.url}
							alt={assetItem.defaultAlt || assetItem.filename}
							loading="lazy"
							class="size-full object-cover"
						/>
						<div class="absolute top-2 left-2 z-10 flex items-center gap-1.5">
							<div
								class="flex size-6 items-center justify-center border border-white/25 bg-black/75 backdrop-blur-xs transition-opacity {isSelected
									? 'opacity-100'
									: 'opacity-80 group-hover:opacity-100'}"
							>
								<TriStateCheckbox
									checked={isSelected}
									ariaLabel={`Pilih media ${assetItem.filename}`}
									onchange={() => selection.toggleOne(assetItem.id)}
								/>
							</div>
							{#if usageBadges.length > 0}
								{#each usageBadges as badgeLabel (badgeLabel)}
									<Badge variant="solid" class="bg-black/80 font-mono text-[10px] text-white">
										{badgeLabel}
									</Badge>
								{/each}
							{:else}
								<Badge
									variant="outline"
									class="border-white/25 bg-black/75 font-mono text-[10px] text-white/80"
								>
									Siap dipakai
								</Badge>
							{/if}
						</div>
					</div>

					<div class="flex flex-1 flex-col gap-2 p-3.5">
						<div class="flex flex-col gap-0.5">
							<h2 class="truncate text-xs font-semibold text-ink" title={assetItem.defaultAlt}>
								{assetItem.defaultAlt || assetItem.filename}
							</h2>
							<span class="truncate font-mono text-[11px] text-ink-mute" title={assetItem.url}>
								{assetItem.url}
							</span>
						</div>

						<div class="font-mono text-[11px] text-ink-mute">
							{assetItem.width}×{assetItem.height}px · {formatBytesReadable(assetItem.sizeBytes)}
							{#if assetItem.usageCount > 0}
								· {assetItem.usageCount} referensi
							{/if}
						</div>

						<div class="mt-auto flex items-center justify-between gap-1.5 border-t border-line pt-2.5">
							<button
								type="button"
								onclick={() => void copyAssetUrl(assetItem)}
								class="flex items-center gap-1 border border-line px-2 py-1 text-[11px] text-ink-soft transition-colors hover:border-ink hover:text-ink"
							>
								<Icon name={copiedAssetId === assetItem.id ? 'check' : 'content_copy'} size={13} />
								<span>{copiedAssetId === assetItem.id ? 'Tersalin' : 'Salin URL'}</span>
							</button>

							<div class="flex items-center gap-1">
								<button
									type="button"
									onclick={() => openEditModal(assetItem)}
									class="p-1.5 text-ink-mute transition-colors hover:text-ink"
									title="Edit Alt Text"
									aria-label="Edit alt text gambar"
								>
									<Icon name="edit" size={15} />
								</button>
								<button
									type="button"
									disabled={deletingId === assetItem.id}
									onclick={() => void handleDeleteAsset(assetItem)}
									class="p-1.5 text-ink-mute transition-colors hover:text-red-400 disabled:opacity-50"
									title="Hapus gambar"
									aria-label="Hapus gambar"
								>
									<Icon name="delete" size={15} />
								</button>
							</div>
						</div>
					</div>
				</article>
			{/each}
		</div>

		<div class="pt-2">
			<PaginationControl
				{currentPage}
				{totalPages}
				totalItems={data.assets.length}
				{pageSize}
				onpagechange={(targetPageNumber) => {
					currentPage = targetPageNumber;
					selection.clear();
				}}
			/>
		</div>
	{/if}
</div>

{#if editingAsset}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
		<div class="card w-full max-w-md border border-line bg-surface p-5 shadow-2xl">
			<div class="flex items-center justify-between border-b border-line pb-3">
				<h3 class="text-sm font-bold text-ink">Edit Alt Text Media</h3>
				<button
					type="button"
					onclick={() => (editingAsset = null)}
					class="text-ink-mute hover:text-ink"
					aria-label="Tutup dialog"
				>
					<Icon name="close" size={18} />
				</button>
			</div>

			<div class="mt-4 flex flex-col gap-4">
				<div class="flex flex-col gap-1.5">
					<label for="media_alt" class="text-xs font-semibold text-ink">Default Alt Text</label>
					<input
						id="media_alt"
						type="text"
						bind:value={editAltValue}
						class="border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
					/>
				</div>

				<div class="flex justify-end gap-2 border-t border-line pt-3">
					<Button type="button" variant="outline" onclick={() => (editingAsset = null)}>
						Batal
					</Button>
					<Button type="button" variant="solid" disabled={isSavingEdit} onclick={() => void saveAssetMetadata()}>
						{isSavingEdit ? 'Menyimpan...' : 'Simpan'}
					</Button>
				</div>
			</div>
		</div>
	</div>
{/if}
