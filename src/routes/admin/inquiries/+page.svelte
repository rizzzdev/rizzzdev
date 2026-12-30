<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { ActionData, PageData } from './$types';
	import type { ContactInquiryRecord } from '$lib/modules/contact-inquiries';
	import { DataTable } from '$lib/components/organisms';
	import {
		BulkActionBar,
		PaginationControl,
		createBulkSelection,
		executeBulkDeleteRequest,
		requestConfirm
	} from '$lib/components/molecules';
	import { Badge, Button, Icon, TriStateCheckbox } from '$lib/components/atoms';
	import { formatToWIB } from '$lib/modules/shared';

	interface PageProperties {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: PageProperties = $props();

	let selectedInquiry = $state<ContactInquiryRecord | null>(null);
	let isSubmitting = $state(false);

	let currentPage = $state(1);
	const pageSize = 8;
	const totalPages = $derived(Math.max(1, Math.ceil(data.inquiries.length / pageSize)));
	const paginatedInquiries = $derived(
		data.inquiries.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);
	const visibleInquiryIds = $derived(paginatedInquiries.map((inquiryItem) => inquiryItem.id));

	const selection = createBulkSelection();
	let isBulkDeleting = $state(false);
	let bulkFeedback = $state<{ type: 'success' | 'error'; message: string } | null>(null);

	async function handleBulkDelete(): Promise<void> {
		if (selection.count === 0) return;
		const confirmed = await requestConfirm({
			title: `Hapus ${selection.count} pesan inquiry?`,
			message: `${selection.count} pesan terpilih akan dihapus (soft delete).`,
			confirmLabel: 'Hapus',
			cancelLabel: 'Batal'
		});
		if (!confirmed) return;

		isBulkDeleting = true;
		bulkFeedback = null;
		try {
			const result = await executeBulkDeleteRequest('/api/admin/inquiries/bulk-delete', {
				ids: selection.selectedIds
			});
			if (!result.ok) {
				throw new Error(result.message || 'Gagal menghapus pesan terpilih.');
			}
			bulkFeedback = {
				type: 'success',
				message: `${result.deletedCount ?? selection.count} pesan berhasil dihapus.`
			};
			selection.clear();
			await invalidateAll();
		} catch (errorInstance: unknown) {
			bulkFeedback = {
				type: 'error',
				message: errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus pesan.'
			};
		} finally {
			isBulkDeleting = false;
		}
	}

	function openDetailModal(inquiryItem: ContactInquiryRecord): void {
		selectedInquiry = inquiryItem;
	}

	function closeDetailModal(): void {
		selectedInquiry = null;
	}
</script>

<svelte:head>
	<title>Inquiries CMS — rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<!-- Page Header in Content Container -->
	<div>
		<h1 class="text-2xl font-bold tracking-tight text-ink">Pesan Masuk (Contact Inquiries)</h1>
		<p class="mt-1 text-xs text-ink-mute">
			Inbox pesan pertanyaan dan penawaran proyek dari calon klien.
		</p>
	</div>

	<!-- Filter Status Tabs -->
	<div class="border-line/60 flex items-center gap-2 border-b pb-3">
		<span class="text-xs font-medium text-ink-mute">Status:</span>
		<a
			href={resolve('/admin/inquiries')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentStatus === 'ALL'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Semua ({data.counts.total})
		</a>
		<a
			href={resolve('/admin/inquiries?status=NEW')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentStatus === 'NEW'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Baru (NEW) ({data.counts.new})
		</a>
		<a
			href={resolve('/admin/inquiries?status=READ')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentStatus === 'READ'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Dibaca (READ) ({data.counts.read})
		</a>
		<a
			href={resolve('/admin/inquiries?status=REPLIED')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentStatus === 'REPLIED'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Dibalas (REPLIED) ({data.counts.replied})
		</a>
	</div>

	<!-- Feedback Alert -->
	{#if bulkFeedback}
		<div
			class="border p-4 text-xs {bulkFeedback.type === 'error'
				? 'border-red-500/30 bg-red-500/10 text-red-400'
				: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'}"
		>
			{bulkFeedback.type === 'error' ? '✕' : '✓'} {bulkFeedback.message}
		</div>
	{:else if form?.errorMessage}
		<div class="border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-400">
			✕ {form.errorMessage}
		</div>
	{:else if form?.successMessage}
		<div class="border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-400">
			✓ {form.successMessage}
		</div>
	{/if}

	<BulkActionBar
		selectedCount={selection.count}
		isDeleting={isBulkDeleting}
		itemLabel="pesan"
		ondelete={() => void handleBulkDelete()}
		onclear={() => selection.clear()}
	/>

	<!-- Inquiries Data Table with Smart Pagination -->
	<DataTable
		items={paginatedInquiries}
		emptyTitle="Tidak Ada Pesan Masuk"
		emptyDescription="Belum ada formulir kontak yang dikirim oleh pengunjung."
		emptyIcon="mail"
	>
		{#snippet header()}
			<tr>
				<th class="w-10 px-4 py-3">
					<TriStateCheckbox
						checked={selection.isAllVisibleSelected(visibleInquiryIds)}
						indeterminate={selection.isSomeVisibleSelected(visibleInquiryIds)}
						ariaLabel="Pilih semua pesan di halaman ini"
						onchange={() => selection.toggleAllVisible(visibleInquiryIds)}
					/>
				</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Status</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Pengirim</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Subjek & Pesan</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Waktu Masuk</th>
				<th class="px-4 py-3 text-right text-xs font-semibold uppercase text-ink-mute">Aksi</th>
			</tr>
		{/snippet}

		{#snippet row(inquiryRecord)}
			<tr class="transition-colors hover:bg-surface-2/50 {selection.has(inquiryRecord.id) ? 'bg-surface-2/70' : ''}">
				<td class="w-10 px-4 py-3">
					<TriStateCheckbox
						checked={selection.has(inquiryRecord.id)}
						ariaLabel={`Pilih pesan dari ${inquiryRecord.name}`}
						onchange={() => selection.toggleOne(inquiryRecord.id)}
					/>
				</td>
				<td class="px-4 py-3">
					{#if inquiryRecord.status === 'NEW'}
						<Badge variant="solid" class="bg-blue-500/20 text-[10px] text-blue-300">BARU</Badge>
					{:else if inquiryRecord.status === 'READ'}
						<Badge variant="outline" class="text-[10px] text-ink-mute">DIBACA</Badge>
					{:else}
						<Badge variant="solid" class="bg-emerald-500/20 text-[10px] text-emerald-300">
							DIBALAS
						</Badge>
					{/if}
				</td>
				<td class="px-4 py-3">
					<div class="flex flex-col">
						<span class="font-medium text-ink">{inquiryRecord.name}</span>
						<span class="font-mono text-xs text-ink-mute">{inquiryRecord.email}</span>
					</div>
				</td>
				<td class="px-4 py-3">
					<div class="flex flex-col">
						<span class="font-semibold text-ink">{inquiryRecord.subject}</span>
						<span class="max-w-md truncate text-xs text-ink-mute">{inquiryRecord.message}</span>
					</div>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">
					{formatToWIB(inquiryRecord.createdAt)}
				</td>
				<td class="px-4 py-3 text-right">
					<div class="flex items-center justify-end gap-1">
						<Button
							variant="outline"
							onclick={() => openDetailModal(inquiryRecord)}
							class="h-7 px-2.5 text-xs"
						>
							<Icon name="visibility" size={14} class="mr-1" />
							<span>Buka</span>
						</Button>

						<form
							method="POST"
							action="?/delete"
							use:enhance={() => {
								isSubmitting = true;
								return async ({ update }) => {
									await update();
									isSubmitting = false;
								};
							}}
							class="inline-block"
						>
							<input type="hidden" name="inquiryId" value={inquiryRecord.id} />
							<Button
								type="submit"
								variant="ghost"
								disabled={isSubmitting}
								ariaLabel="Hapus pesan"
								class="h-7 px-2 text-xs text-ink-mute hover:text-red-400"
							>
								<Icon name="delete" size={16} />
							</Button>
						</form>
					</div>
				</td>
			</tr>
		{/snippet}

		{#snippet pagination()}
			<PaginationControl
				{currentPage}
				{totalPages}
				totalItems={data.inquiries.length}
				{pageSize}
				onpagechange={(targetPageNumber) => {
					currentPage = targetPageNumber;
					selection.clear();
				}}
			/>
		{/snippet}
	</DataTable>
</div>

<!-- Modal Dialog Read & Update Inquiry -->
{#if selectedInquiry}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto">
		<div class="card my-auto flex max-h-[90dvh] w-full max-w-lg flex-col border border-line bg-surface shadow-2xl overflow-hidden">
			<div class="flex-shrink-0 border-b border-line px-6 py-4 flex items-start justify-between bg-surface">
				<div>
					<h3 class="text-lg font-bold text-ink">{selectedInquiry.subject}</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Pesan masuk dari <span class="font-medium text-ink">{selectedInquiry.name}</span> ({selectedInquiry.email})
					</p>
				</div>
				<button
					type="button"
					onclick={closeDetailModal}
					class="p-1 text-ink-mute transition-colors hover:text-ink"
					aria-label="Tutup dialog"
				>
					<Icon name="close" size={18} />
				</button>
			</div>

			<div class="flex-1 overflow-y-auto p-6 space-y-4">
				<div
					class="border-line-soft bg-surface-2/60 border p-4 text-sm whitespace-pre-wrap text-ink"
				>
					{selectedInquiry.message}
				</div>

				<div class="flex items-center justify-between text-xs text-ink-mute">
					<span>Diterima: {formatToWIB(selectedInquiry.createdAt)}</span>
					<span>IP: {selectedInquiry.ipAddress || '-'}</span>
				</div>
			</div>

			<!-- Update Status Actions Footer -->
			<div class="flex-shrink-0 border-t border-line px-6 py-4 flex items-center justify-between bg-surface">
				<span class="text-xs font-medium text-ink-mute">Ubah Status:</span>
				<div class="flex items-center gap-2">
					{#each ['NEW', 'READ', 'REPLIED'] as statusChoice (statusChoice)}
						<form
							method="POST"
							action="?/updateStatus"
							use:enhance={() => {
								isSubmitting = true;
								return async ({ update }) => {
									await update();
									isSubmitting = false;
									closeDetailModal();
								};
							}}
							class="inline-block"
						>
							<input type="hidden" name="inquiryId" value={selectedInquiry.id} />
							<input type="hidden" name="status" value={statusChoice} />
							<Button
								type="submit"
								variant={selectedInquiry.status === statusChoice ? 'solid' : 'outline'}
								disabled={isSubmitting}
								class="h-7 px-2.5 text-xs"
							>
								{statusChoice}
							</Button>
						</form>
					{/each}
				</div>
			</div>
		</div>
	</div>
{/if}
