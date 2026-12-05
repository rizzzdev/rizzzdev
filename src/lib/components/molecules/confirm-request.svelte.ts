/** Permintaan konfirmasi — dikonsumsi komponen ConfirmModal. */
export interface ConfirmRequest {
	title: string;
	/** Penjelasan opsional di bawah judul. */
	message?: string;
	/** Label tombol konfirmasi (default "Confirm"). */
	confirmLabel?: string;
	/** Label tombol batal (default "Cancel"). */
	cancelLabel?: string;
}

interface PendingConfirm {
	request: ConfirmRequest;
	resolve: (value: boolean) => void;
}

let pendingConfirm = $state<PendingConfirm | null>(null);

/**
 * Request konfirmasi yang sedang menunggu keputusan (null = modal tertutup).
 * Dipakai dalam `$derived` di komponen agar reaktif — Svelte melarang export
 * `$derived` langsung dari module, jadi diekspos sebagai fungsi.
 */
export function getActiveConfirm(): ConfirmRequest | null {
	return pendingConfirm ? pendingConfirm.request : null;
}

/**
 * Buka modal konfirmasi — resolve `true` saat pengguna mengonfirmasi,
 * `false` saat membatalkan (tombol Cancel, klik backdrop, atau ESC).
 * Pengganti `window.confirm` (async, tanpa memblokir event loop).
 */
export function requestConfirm(request: ConfirmRequest): Promise<boolean> {
	return new Promise((resolve) => {
		pendingConfirm = { request, resolve };
	});
}

/** Tutup modal dan selesaikan promise — dipanggil komponen (tombol/ESC/backdrop). */
export function settleConfirm(value: boolean): void {
	const pending = pendingConfirm;
	pendingConfirm = null;
	pending?.resolve(value);
}
