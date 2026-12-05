<script lang="ts">
	import type { InquiryItem, InquiryStatus } from '$lib/features/analytics';
	import { Badge } from '$lib/components';

	interface InquiryTableProps {
		items: InquiryItem[];
		onMarkRead: (id: string) => void;
		onDelete: (id: string) => void;
	}

	let { items, onMarkRead, onDelete }: InquiryTableProps = $props();

	let expandedId = $state<string | null>(null);

	const statusLabel: Record<InquiryStatus, string> = {
		new: 'New',
		read: 'Read',
		replied: 'Replied'
	};

	function toggleExpanded(id: string) {
		expandedId = expandedId === id ? null : id;
	}

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}

	function formatDateTime(iso: string): string {
		return new Date(iso).toLocaleString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<div class="overflow-x-auto border border-line bg-surface">
	<table class="w-full min-w-160 border-collapse">
		<thead>
			<tr class="border-b border-line bg-base-alt">
				<th
					class="px-4 py-3 text-left font-mono text-micro font-semibold tracking-label text-ink-faint uppercase"
				>
					Name
				</th>
				<th
					class="px-4 py-3 text-left font-mono text-micro font-semibold tracking-label text-ink-faint uppercase"
				>
					Email
				</th>
				<th
					class="px-4 py-3 text-left font-mono text-micro font-semibold tracking-label text-ink-faint uppercase"
				>
					Subject
				</th>
				<th
					class="px-4 py-3 text-left font-mono text-micro font-semibold tracking-label text-ink-faint uppercase"
				>
					Date
				</th>
				<th
					class="px-4 py-3 text-left font-mono text-micro font-semibold tracking-label text-ink-faint uppercase"
				>
					Status
				</th>
				<th
					class="px-4 py-3 text-right font-mono text-micro font-semibold tracking-label text-ink-faint uppercase"
				>
					Actions
				</th>
			</tr>
		</thead>
		<tbody>
			{#each items as item (item.id)}
				<tr
					class="cursor-pointer border-b border-line transition-colors duration-200 last:border-b-0 hover:bg-glow"
					onclick={() => toggleExpanded(item.id)}
				>
					<td class="px-4 py-4 font-semibold whitespace-nowrap">{item.name}</td>
					<td class="px-4 py-4 font-mono text-note whitespace-nowrap text-ink-mute">
						{item.email}
					</td>
					<td class="max-w-70 truncate px-4 py-4 text-ink-soft">{item.subject}</td>
					<td
						class="px-4 py-4 font-mono text-caption tracking-mono-sm whitespace-nowrap text-ink-faint"
					>
						{formatDate(item.createdAt)}
					</td>
					<td class="px-4 py-4">
						<Badge pill class={item.status === 'new' ? 'border-line-strong text-ink' : ''}>
							<span class="size-1.5 bg-current" aria-hidden="true"></span>
							{statusLabel[item.status]}
						</Badge>
					</td>
					<td class="px-4 py-4 text-right whitespace-nowrap">
						<button
							type="button"
							class="icon-btn"
							aria-label={expandedId === item.id ? 'Close message' : 'Open message'}
							onclick={(event) => {
								event.stopPropagation();
								toggleExpanded(item.id);
							}}
						>
							{expandedId === item.id ? '×' : '→'}
						</button>
						<button
							type="button"
							class="icon-btn ml-2"
							aria-label="Delete inquiry"
							onclick={(event) => {
								event.stopPropagation();
								onDelete(item.id);
							}}
						>
							×
						</button>
					</td>
				</tr>
				{#if expandedId === item.id}
					<tr class="border-b border-line bg-base-alt last:border-b-0">
						<td colspan="6" class="p-6">
							<div
								class="flex flex-wrap gap-4 font-mono text-caption tracking-mono-sm text-ink-faint uppercase"
							>
								<span>
									From: <b class="text-ink">{item.email}</b>
								</span>
								<span>
									Received: <b class="text-ink">{formatDateTime(item.createdAt)}</b>
								</span>
							</div>
							<p class="mt-4 max-w-180 whitespace-pre-wrap text-ink-soft">{item.message}</p>
							<div class="mt-5 flex flex-wrap gap-3">
								{#if item.status !== 'read'}
									<button
										type="button"
										class="btn"
										onclick={(event) => {
											event.stopPropagation();
											onMarkRead(item.id);
										}}
									>
										Mark as read
									</button>
								{/if}
							</div>
						</td>
					</tr>
				{/if}
			{/each}
		</tbody>
	</table>
	{#if items.length === 0}
		<p class="p-8 text-center font-mono text-micro tracking-label text-ink-faint uppercase">
			No inquiries in this status.
		</p>
	{/if}
</div>

<style>
	.icon-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border: 1px solid var(--border);
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--text-faint);
		transition: all 0.3s var(--ease);
	}
	.icon-btn:hover {
		border-color: var(--text);
		color: var(--text);
	}
</style>
