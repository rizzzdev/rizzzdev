<script lang="ts">
	import { Button, InquiryTable, requestConfirm } from '$lib/components';
	import {
		deleteInquiry,
		fetchInquiries,
		updateInquiryStatus,
		toCsv,
		downloadTextFile,
		datedFilename,
		type InquiryItem,
		type InquiryStatus
	} from '$lib/features/analytics';
	import type { AdminSession } from '$lib/features/api';

	interface AdminInquiriesProps {
		session: AdminSession;
	}

	let { session }: AdminInquiriesProps = $props();

	type StatusFilter = InquiryStatus | 'all';

	const STATUS_FILTERS: StatusFilter[] = ['all', 'new', 'read', 'replied'];

	let activeFilter = $state<StatusFilter>('all');
	let inquiries = $state<InquiryItem[]>([]);
	let totalCount = $state(0);
	let isLoading = $state(true);

	const filteredInquiries = $derived(
		activeFilter === 'all' ? inquiries : inquiries.filter((item) => item.status === activeFilter)
	);

	const newCount = $derived(inquiries.filter((item) => item.status === 'new').length);

	$effect(() => {
		isLoading = true;
		void fetchInquiries(session, 1, 100).then((result) => {
			if (result) {
				inquiries = result.items;
				totalCount = result.total;
			}
			isLoading = false;
		});
	});

	async function markAsRead(id: string) {
		await updateInquiryStatus(session, id, 'read');
		void reloadInquiries();
	}

	async function removeInquiry(id: string) {
		const confirmed = await requestConfirm({
			title: 'Hapus inquiry ini?',
			message: 'Inquiry dihapus (soft delete) dan tidak akan tampil lagi di dashboard.',
			confirmLabel: 'Delete'
		});
		if (!confirmed) return;
		await deleteInquiry(session, id);
		void reloadInquiries();
	}

	async function reloadInquiries() {
		const result = await fetchInquiries(session, 1, 100);
		if (result) {
			inquiries = result.items;
			totalCount = result.total;
		}
	}

	function exportCsv() {
		const header = ['Name', 'Email', 'Subject', 'Date', 'Status', 'Message'];
		const rows = filteredInquiries.map((item) => [
			item.name,
			item.email,
			item.subject,
			item.createdAt,
			item.status,
			item.message
		]);
		downloadTextFile(datedFilename('inquiries'), toCsv(header, rows));
	}
</script>

<div>
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div class="flex flex-wrap gap-3" role="group" aria-label="Inquiry status filter">
			{#each STATUS_FILTERS as filter (filter)}
				<button
					type="button"
					class="filter-pill"
					aria-pressed={activeFilter === filter}
					onclick={() => (activeFilter = filter)}
				>
					{filter === 'all'
						? `All (${totalCount})`
						: `${filter.charAt(0).toUpperCase()}${filter.slice(1)} (${inquiries.filter((item) => item.status === filter).length})`}
				</button>
			{/each}
		</div>
		<Button variant="outline" onclick={exportCsv} disabled={filteredInquiries.length === 0}>
			Export CSV
		</Button>
	</div>

	{#if newCount > 0}
		<p class="mt-4 font-mono text-micro tracking-hairline text-ink-soft uppercase">
			{newCount} new {newCount === 1 ? 'inquiry' : 'inquiries'} — belum dibaca.
		</p>
	{/if}

	<div class="mt-6">
		{#if isLoading}
			<p class="py-16 text-center font-mono text-micro tracking-label text-ink-faint uppercase">
				Loading inquiries…
			</p>
		{:else}
			<InquiryTable items={filteredInquiries} onMarkRead={markAsRead} onDelete={removeInquiry} />
		{/if}
	</div>
</div>
