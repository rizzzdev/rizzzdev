import { env } from '$env/dynamic/public';
import type { ContentCollections, Lang, MasterData } from '$lib/features/cms';
import type { JsonValue } from './json';

const DEFAULT_API_BASE_URL = '';
const FETCH_TIMEOUT_MS = 3000;

/**
 * Base URL API CMS. Karena api-rizzzdev telah dipensiunkan, default mengarah
 * ke instance lokal SvelteKit mandiri (path relatif).
 */
export const apiBaseUrl = (): string =>
	(env.PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '');

export const isRecord = (value: JsonValue): value is Record<string, JsonValue> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Ubah path thumbnail dari API (`/uploads/...`) menjadi URL yang dapat
 * diakses langsung melalui endpoint uploads SvelteKit lokal (/uploads/[...file]).
 */
export const thumbnailSrc = (path: string): string => {
	if (!path) return '';
	if (path.startsWith('http://') || path.startsWith('https://')) return path;
	const baseUrl = apiBaseUrl();
	const normalizedPath = path.startsWith('/') ? path : `/${path}`;
	return baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;
};

/**
 * Validasi struktural envelope API `{ error, statusCode, message, data }`.
 * Mengembalikan `{ ok: true, data, message }` saat sukses, atau
 * `{ ok: false, message }` saat error / bentuk tak valid.
 */
export function parseEnvelope(
	value: JsonValue
): { ok: true; data: JsonValue; message: string } | { ok: false; message: string } {
	if (!isRecord(value)) return { ok: false, message: 'Respons API tidak valid.' };
	const message = typeof value.message === 'string' ? value.message : '';
	if (value.error !== false) return { ok: false, message: message || 'Permintaan ditolak API.' };
	return { ok: true, data: value.data, message };
}

/**
 * Fetch dengan timeout + fail-safe — satu-satunya tempat pola abort/try-catch
 * untuk request API publik (master, konten, analytics GET). Mengembalikan
 * `null` saat timeout, gagal jaringan, atau respons non-2xx. Timeout default
 * 3s; caller analytics memakai 8s (jendela data lebih besar).
 */
export async function fetchWithTimeout(
	fetchFn: typeof fetch,
	url: string,
	init: RequestInit = {},
	timeoutMs: number = FETCH_TIMEOUT_MS
): Promise<Response | null> {
	try {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeoutMs);
		try {
			const response = await fetchFn(url, { ...init, signal: controller.signal });
			return response.ok ? response : null;
		} finally {
			clearTimeout(timer);
		}
	} catch {
		return null;
	}
}

/**
 * Ambil master data (tech stacks + post/project categories).
 * Karena api-rizzzdev telah dipensiunkan, fungsi mengembalikan null secara instan
 * sehingga aplikasi langsung menggunakan data master bawaan tanpa request jaringan.
 */
export async function fetchMasterData(_fetchFn: typeof fetch = fetch): Promise<MasterData | null> {
	return null;
}

/**
 * Ambil konten satu bahasa dari API CMS.
 * Karena api-rizzzdev telah dipensiunkan, fungsi mengembalikan null secara instan
 * sehingga aplikasi langsung menggunakan konten portofolio bundle tanpa request jaringan.
 */
export async function fetchContent(
	_lang: Lang,
	_fetchFn: typeof fetch = fetch
): Promise<ContentCollections | null> {
	return null;
}
