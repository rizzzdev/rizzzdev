<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import type { AuditLogRecord } from '$lib/modules/audit-logs';
	import { DataTable } from '$lib/components/organisms';
	import { JsonPayloadModal, PaginationControl } from '$lib/components/molecules';
	import { Badge, Button, Icon } from '$lib/components/atoms';
	import { formatToWIB } from '$lib/modules/shared';

	interface PageProperties {
		data: PageData;
	}

	let { data }: PageProperties = $props();

	let selectedAuditPayload = $state<AuditLogRecord | null>(null);
	let currentPage = $state(1);
	const pageSize = 12;
	const totalPages = $derived(Math.max(1, Math.ceil(data.auditLogs.length / pageSize)));
	const paginatedAuditLogs = $derived(
		data.auditLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);
</script>

<svelte:head>
	<title>Audit Log CMS — rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<!-- Page Header in Content Container -->
	<div>
		<h1 class="text-2xl font-bold tracking-tight text-ink">Jejak Audit (Audit Log)</h1>
		<p class="mt-1 text-xs text-ink-mute">
			Viewer read-only jejak seluruh operasi tulis dan modifikasi konten CMS.
		</p>
	</div>

	<!-- Filter Action Tabs -->
	<div class="border-line/60 flex items-center gap-2 border-b pb-3">
		<span class="text-xs font-medium text-ink-mute">Aksi:</span>
		<a
			href={resolve('/admin/audit-log')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentAction === 'ALL'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Semua Aksi ({data.counts.total})
		</a>
		<a
			href={resolve('/admin/audit-log?action=CREATE')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentAction === 'CREATE'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			CREATE ({data.counts.create})
		</a>
		<a
			href={resolve('/admin/audit-log?action=UPDATE')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentAction === 'UPDATE'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			UPDATE ({data.counts.update})
		</a>
		<a
			href={resolve('/admin/audit-log?action=DELETE')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentAction === 'DELETE'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			DELETE ({data.counts.delete})
		</a>
	</div>

	<!-- 4-State UI Matrix Data Table with Smart Pagination -->
	<DataTable
		items={paginatedAuditLogs}
		emptyTitle="Belum Ada Jejak Audit"
		emptyDescription="Belum ada catatan aktivitas untuk filter aksi ini."
		emptyIcon="history"
	>
		{#snippet header()}
			<tr>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Waktu Kejadian</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Aktivitas</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Tipe Entitas</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Pelaku (Actor)</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Payload Ringkas</th>
				<th class="px-4 py-3 text-right text-xs font-semibold uppercase text-ink-mute">Aksi</th>
			</tr>
		{/snippet}

		{#snippet row(auditRecord)}
			<tr class="transition-colors hover:bg-surface-2/50">
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">
					{formatToWIB(auditRecord.createdAt)}
				</td>
				<td class="px-4 py-3">
					<Badge
						variant="outline"
						class="font-mono text-[10px] uppercase {auditRecord.action === 'CREATE'
							? 'border-emerald-500/50 text-emerald-400'
							: auditRecord.action === 'UPDATE'
								? 'border-sky-500/50 text-sky-400'
								: auditRecord.action === 'UPLOAD'
									? 'border-amber-500/50 text-amber-300'
									: 'border-red-500/50 text-red-400'}"
					>
						{auditRecord.action}
					</Badge>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink">
					{auditRecord.entityType}
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">{auditRecord.actorId}</td>
				<td class="max-w-md truncate px-4 py-3 font-mono text-xs text-ink-mute">
					{JSON.stringify(auditRecord.payload)}
				</td>
				<td class="px-4 py-3 text-right">
					<div class="flex items-center justify-end gap-1">
						<Button
							type="button"
							variant="ghost"
							onclick={() => (selectedAuditPayload = auditRecord)}
							ariaLabel="Lihat payload"
							class="h-7 px-2 text-xs text-ink-mute hover:text-ink"
						>
							<Icon name="visibility" size={16} />
						</Button>
					</div>
				</td>
			</tr>
		{/snippet}

		{#snippet pagination()}
			<PaginationControl
				{currentPage}
				{totalPages}
				totalItems={data.auditLogs.length}
				{pageSize}
				onpagechange={(targetPageNumber) => (currentPage = targetPageNumber)}
			/>
		{/snippet}
	</DataTable>
</div>

<JsonPayloadModal
	auditRecord={selectedAuditPayload}
	onclose={() => (selectedAuditPayload = null)}
/>
