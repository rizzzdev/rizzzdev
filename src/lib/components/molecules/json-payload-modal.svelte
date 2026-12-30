<script lang="ts">
	import { fade } from 'svelte/transition';
	import type { AuditLogRecord } from '$lib/modules/audit-logs';
	import { Badge, Button, Icon } from '$lib/components/atoms';
	import { formatToWIB } from '$lib/modules/shared';
	import { tokenizePrettyJson, type JsonTokenType } from './json-highlighter';

	interface JsonPayloadModalProperties {
		auditRecord: AuditLogRecord | null;
		onclose: () => void;
	}

	let { auditRecord, onclose }: JsonPayloadModalProperties = $props();

	let overlayElement = $state<HTMLDivElement | undefined>();
	let dialogElement = $state<HTMLDivElement | undefined>();
	let closeButtonElement = $state<HTMLButtonElement | undefined>();
	let copied = $state(false);
	let triggerElement: HTMLElement | null = null;
	let backgroundNodes: HTMLElement[] = [];
	let previousBodyOverflow = '';

	const tokenizedJson = $derived(
		auditRecord ? tokenizePrettyJson(auditRecord.payload) : { formattedText: '{}', lines: [] }
	);

	function tokenClass(type: JsonTokenType): string {
		switch (type) {
			case 'key':
				return 'text-sky-400';
			case 'string':
				return 'text-emerald-400';
			case 'number':
				return 'text-amber-300';
			case 'boolean':
				return 'text-violet-400';
			case 'null':
				return 'text-rose-400 italic';
			case 'punctuation':
				return 'text-zinc-400';
			default:
				return '';
		}
	}

	async function copyJson(): Promise<void> {
		if (typeof navigator === 'undefined' || !navigator.clipboard) {
			return;
		}
		await navigator.clipboard.writeText(tokenizedJson.formattedText);
		copied = true;
		setTimeout(() => {
			copied = false;
		}, 1800);
	}

	function trapFocus(event: KeyboardEvent): void {
		if (event.key !== 'Tab' || !dialogElement) return;
		const focusable = dialogElement.querySelectorAll<HTMLElement>(
			'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
		);
		if (focusable.length === 0) {
			event.preventDefault();
			return;
		}
		const first = focusable[0];
		const last = focusable[focusable.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	}

	$effect(() => {
		if (!auditRecord || !overlayElement) return;
		copied = false;
		triggerElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		previousBodyOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		backgroundNodes = Array.from(document.body.children)
			.filter((node) => node !== overlayElement)
			.filter((node): node is HTMLElement => node instanceof HTMLElement);
		for (const node of backgroundNodes) node.inert = true;
		closeButtonElement?.focus();

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				onclose();
				return;
			}
			trapFocus(event);
		};
		window.addEventListener('keydown', onKeyDown);
		return () => {
			window.removeEventListener('keydown', onKeyDown);
			document.body.style.overflow = previousBodyOverflow;
			for (const node of backgroundNodes) node.inert = false;
			backgroundNodes = [];
			triggerElement?.focus();
			triggerElement = null;
		};
	});
</script>

{#if auditRecord}
	<div bind:this={overlayElement} class="fixed inset-0 z-50">
		<div
			class="absolute inset-0 bg-black/75 backdrop-blur-sm"
			aria-hidden="true"
			onclick={(event) => {
				if (event.target === event.currentTarget) onclose();
			}}
			transition:fade={{ duration: 180 }}
		></div>

		<div class="relative flex min-h-full items-center justify-center p-3 sm:p-6">
			<div
				bind:this={dialogElement}
				role="dialog"
				aria-modal="true"
				aria-labelledby="audit-payload-modal-title"
				class="card flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden border border-line bg-surface shadow-2xl"
			>
				<!-- Modal Header -->
				<div class="flex flex-shrink-0 items-start justify-between gap-4 border-b border-line bg-surface px-6 py-4">
					<div class="flex flex-col gap-1">
						<div class="flex flex-wrap items-center gap-2">
							<h3 id="audit-payload-modal-title" class="text-base font-bold text-ink">
								Detail Payload Audit
							</h3>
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
							<span class="border border-line-soft bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-ink">
								{auditRecord.entityType}
							</span>
						</div>
						<p class="font-mono text-[11px] text-ink-mute">
							Pelaku: <strong class="text-ink">{auditRecord.actorId || 'system'}</strong> ·
							{formatToWIB(auditRecord.createdAt)} ·
							Entity ID: <span class="text-ink-soft">{auditRecord.entityId || '—'}</span>
						</p>
					</div>

					<button
						bind:this={closeButtonElement}
						type="button"
						onclick={onclose}
						class="p-1 text-ink-mute transition-colors hover:text-ink"
						aria-label="Tutup modal payload"
					>
						<Icon name="close" size={18} />
					</button>
				</div>

				<!-- Syntax-Highlighted JSON Body -->
				<div class="flex-1 overflow-auto p-6">
					<div class="overflow-hidden border border-line bg-[#0b0b0e]">
						<div class="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2">
							<span class="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
								application/json
							</span>
							<button
								type="button"
								onclick={() => void copyJson()}
								class="inline-flex items-center gap-1.5 border border-white/15 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-white/40 hover:text-white"
							>
								<Icon name={copied ? 'check' : 'content_copy'} size={13} />
								<span>{copied ? 'Tersalin' : 'Salin JSON'}</span>
							</button>
						</div>

						<pre class="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200"><code>{#each tokenizedJson.lines as lineTokens, lineIndex (lineIndex)}<div class="flex"><span class="mr-4 inline-block w-7 shrink-0 text-right text-zinc-600 select-none">{lineIndex + 1}</span><span class="whitespace-pre">{#each lineTokens as token, tokenIndex (tokenIndex)}{#if token.type === 'whitespace'}{token.value}{:else}<span class={tokenClass(token.type)}>{token.value}</span>{/if}{/each}</span></div>{/each}</code></pre>
					</div>
				</div>

				<!-- Modal Footer -->
				<div class="flex flex-shrink-0 items-center justify-end border-t border-line bg-surface px-6 py-3.5">
					<Button type="button" variant="outline" onclick={onclose} class="h-8 px-4 text-xs">
						Tutup
					</Button>
				</div>
			</div>
		</div>
	</div>
{/if}
