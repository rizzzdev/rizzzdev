<script lang="ts">
	import { fade } from 'svelte/transition';
	import { getActiveConfirm, settleConfirm } from './confirm-request.svelte';

	const request = $derived(getActiveConfirm());

	/** Durasi 0 saat pengguna meminta reduced motion — transisi tetap ada, tanpa gerakan. */
	const transitionDuration = (fallback: number): number =>
		typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
			? 0
			: fallback;

	/** Gabungan fade + subtle scale — satu directive (Svelte melarang multiple `transition:`). */
	function modalTransition(node: Element, options: { duration?: number }) {
		const duration = options.duration ?? 220;
		return {
			duration,
			css: (progress: number) => `
				opacity: ${progress};
				transform: scale(${0.96 + 0.04 * progress});
			`
		};
	}

	let overlayElement: HTMLDivElement | undefined = $state();
	let dialogElement: HTMLDivElement | undefined = $state();
	let confirmButton: HTMLButtonElement | undefined = $state();

	/** Elemen yang memicu modal — fokus dikembalikan ke sini saat modal ditutup. */
	let triggerElement: HTMLElement | null = null;

	/** Latar yang di-inert saat modal terbuka (dipulihkan saat tutup). */
	let backgroundNodes: HTMLElement[] = [];
	/** Nilai overflow body sebelum modal — dipulihkan saat tutup. */
	let previousBodyOverflow = '';

	/** Focus trap: Tab/Shift+Tab berputar di antara elemen focusable di dalam dialog. */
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

	// Saat modal terbuka: simpan pemicu, kunci scroll, inert-kan latar, fokus ke
	// dalam dialog. Cleanup saat tertutup: pulihkan semuanya + fokus ke pemicu.
	$effect(() => {
		if (!request || !overlayElement) return;
		triggerElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		previousBodyOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		backgroundNodes = Array.from(document.body.children)
			.filter((node) => node !== overlayElement)
			.filter((node): node is HTMLElement => node instanceof HTMLElement);
		for (const node of backgroundNodes) node.inert = true;
		confirmButton?.focus();

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				settleConfirm(false);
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

{#if request}
	<div bind:this={overlayElement} class="fixed inset-0 z-50">
		<!-- Klik pada backdrop (bukan kartu) membatalkan — handler di backdrop itu sendiri. -->
		<div
			class="absolute inset-0 bg-black/60 backdrop-blur-sm"
			aria-hidden="true"
			onclick={(event) => {
				if (event.target === event.currentTarget) settleConfirm(false);
			}}
			transition:fade={{ duration: transitionDuration(200) }}
		></div>
		<div class="relative flex min-h-full items-center justify-center p-4">
			<div
				bind:this={dialogElement}
				class="card w-full max-w-md p-8"
				role="dialog"
				aria-modal="true"
				aria-labelledby="confirm-modal-title"
				aria-describedby={request.message ? 'confirm-modal-message' : undefined}
				transition:modalTransition={{ duration: transitionDuration(220) }}
			>
				<span class="eyebrow">Confirm</span>
				<h2 id="confirm-modal-title" class="mt-4 font-serif text-intro">{request.title}</h2>
				{#if request.message}
					<p id="confirm-modal-message" class="mt-4 text-ink-mute">{request.message}</p>
				{/if}
				<div class="mt-8 flex justify-end gap-3">
					<button type="button" class="btn btn-outline" onclick={() => settleConfirm(false)}>
						{request.cancelLabel ?? 'Cancel'}
					</button>
					<button
						type="button"
						class="btn"
						bind:this={confirmButton}
						onclick={() => settleConfirm(true)}
					>
						{request.confirmLabel ?? 'Confirm'}
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}
