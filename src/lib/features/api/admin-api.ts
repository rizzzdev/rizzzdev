import { apiBaseUrl, isRecord, parseEnvelope } from './content-api';
import type { JsonValue } from './json';
import type { ContentState, Lang } from '$lib/features/cms';
import type { MasterItem } from '$lib/data';

const SESSION_STORAGE_KEY = 'rizzzdev:admin-session';
const REQUEST_TIMEOUT_MS = 8000;

// Endpoint auth sentri (di-mount API di /api/v1/auth).
const AUTH_REFRESH_PATH = '/api/v1/auth/refresh';

export interface AdminSession {
	accessToken: string;
	userId: string;
	username: string;
	roles: string[];
}

export interface PushResult {
	ok: boolean;
	message: string;
}

export interface UploadResult {
	ok: boolean;
	message: string;
	/** Path relatif thumbnail (`/uploads/...`) — kosong saat gagal. */
	url: string;
}

/** Error terstruktur untuk kegagalan login — pesannya aman ditampilkan ke admin. */
export class AdminApiError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'AdminApiError';
	}
}

function readStoredSession(): AdminSession | null {
	if (typeof sessionStorage === 'undefined') return null;
	try {
		const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as JsonValue;
		if (!isRecord(parsed)) return null;
		if (typeof parsed.accessToken !== 'string' || typeof parsed.userId !== 'string') return null;
		if (typeof parsed.username !== 'string') return null;
		if (!Array.isArray(parsed.roles) || !parsed.roles.every((role) => typeof role === 'string')) {
			return null;
		}
		return {
			accessToken: parsed.accessToken,
			userId: parsed.userId,
			username: parsed.username,
			roles: parsed.roles as string[]
		};
	} catch {
		return null;
	}
}

function saveSession(session: AdminSession) {
	try {
		sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
	} catch {
		// storage unavailable — sesi hanya berlaku di memori halaman ini
	}
}

/**
 * Sesi admin aktif. Disimpan di sessionStorage (bukan localStorage) — sesuai
 * aturan: localStorage khusus preferensi tema & bahasa. Sesi hilang saat tab
 * ditutup; bertahan saat reload dalam tab yang sama.
 *
 * Refresh token TIDAK disimpan di JS: dikirim sentri sebagai cookie httpOnly
 * (`refresh_token`, set saat login via `credentials: 'include'`) dan dikirim
 * otomatis oleh browser saat POST /auth/refresh — dasar auto-refresh access
 * token (lihat `authedFetch`).
 */
export const getAdminSession = (): AdminSession | null => readStoredSession();

export function clearAdminSession() {
	try {
		sessionStorage.removeItem(SESSION_STORAGE_KEY);
	} catch {
		// storage unavailable — tidak ada yang perlu dibersihkan
	}
}

/**
 * Login admin ke API CMS. Karena api-rizzzdev telah dipensiunkan dan digantikan
 * oleh form login SSR resmi di /auth/login, fungsi ini mengarahkan ke alur resmi.
 */
export async function loginAdmin(_username: string, _password: string): Promise<AdminSession> {
	throw new AdminApiError('Gunakan form login resmi di /auth/login.');
}

/**
 * Refresh access token via `POST /auth/refresh`. Refresh token dikirim
 * otomatis oleh browser sebagai cookie httpOnly (set saat login) — tidak
 * pernah tersentuh JavaScript. Mengembalikan access token baru, atau `null`
 * saat refresh gagal (cookie hilang / sesi dicabut server). Fail-safe.
 */
export async function refreshAccessToken(): Promise<string | null> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
	try {
		const response = await fetch(`${apiBaseUrl()}${AUTH_REFRESH_PATH}`, {
			method: 'POST',
			credentials: 'include',
			headers: { accept: 'application/json' },
			signal: controller.signal
		});
		const envelope = parseEnvelope(await response.json().catch(() => null));
		if (!envelope.ok || !isRecord(envelope.data)) return null;
		const token = envelope.data.accessToken;
		return typeof token === 'string' && token ? token : null;
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Kirim request ber-Bearer ke API dengan auto-refresh access token:
 * - 401 (token kedaluwarsa/ditolak) → refresh SATU kali via `/auth/refresh`,
 *   sesi diperbarui, lalu request asli diulangi satu kali.
 * - Refresh gagal, atau retry masih 401 → sesi dibersihkan dan mengembalikan
 *   `null` — caller menampilkan pesan "login ulang".
 * - Header `X-New-Access-Token` (auto-refresh server-side sentri saat cookie
 *   refresh valid) ikut diserap agar token tersimpan selalu segar.
 */
async function authedFetch(
	session: AdminSession,
	url: string,
	init: RequestInit
): Promise<Response | null> {
	const attempt = (token: string) =>
		fetch(url, {
			...init,
			credentials: 'include',
			headers: { ...init.headers, authorization: `Bearer ${token}` }
		});

	const absorbNewToken = (response: Response) => {
		const header = response.headers.get('X-New-Access-Token');
		if (header) {
			session.accessToken = header;
			saveSession(session);
		}
	};

	let response = await attempt(session.accessToken);
	absorbNewToken(response);
	if (response.status !== 401) return response;

	const fresh = await refreshAccessToken();
	if (!fresh) {
		clearAdminSession();
		return null;
	}
	session.accessToken = fresh;
	saveSession(session);
	response = await attempt(fresh);
	absorbNewToken(response);
	if (response.status === 401) {
		// Retry sekali pun masih ditolak — sesi benar-benar berakhir.
		clearAdminSession();
		return null;
	}
	return response;
}

/**
 * Upload thumbnail ke API (`POST /uploads/thumbnail`, multipart field
 * `thumbnail`). Mengembalikan path relatif yang siap disimpan di item konten.
 * Fail-safe: tidak melempar — mengembalikan `{ ok, message, url }`.
 */
export async function uploadThumbnail(file: File, session: AdminSession): Promise<UploadResult> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
	try {
		const form = new FormData();
		form.append('thumbnail', file);
		const response = await authedFetch(
			session,
			`${apiBaseUrl()}/api/v1/portfolio/uploads/thumbnail`,
			{ method: 'POST', body: form, signal: controller.signal }
		);
		if (!response) {
			return { ok: false, message: 'Sesi berakhir — silakan login ulang.', url: '' };
		}
		const envelope = parseEnvelope(await response.json().catch(() => null));
		if (!envelope.ok || !isRecord(envelope.data)) {
			return {
				ok: false,
				message: envelope.message || `Gagal upload (${response.status}).`,
				url: ''
			};
		}
		const url = envelope.data.url;
		if (typeof url !== 'string' || !url) {
			return { ok: false, message: 'Respons upload dari API tidak valid.', url: '' };
		}
		return { ok: true, message: 'Thumbnail berhasil diunggah.', url };
	} catch {
		return { ok: false, message: 'Tidak dapat terhubung ke API CMS.', url: '' };
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Kirim koleksi yang dapat diedit admin satu bahasa ke API (`PUT /content`
 * dengan Bearer token). Site/copy/ui tidak dikirim — konten statis bundle.
 * Fail-safe: tidak melempar — mengembalikan `{ ok, message }` untuk status UI.
 */
export async function pushContent(
	targetLang: Lang,
	state: ContentState,
	session: AdminSession
): Promise<PushResult> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
	try {
		const collections = {
			services: state.services,
			projects: state.projects,
			posts: state.posts
		};
		const response = await authedFetch(
			session,
			`${apiBaseUrl()}/api/v1/portfolio/content?lang=${targetLang}`,
			{
				method: 'PUT',
				headers: { 'content-type': 'application/json', accept: 'application/json' },
				body: JSON.stringify(collections),
				signal: controller.signal
			}
		);
		if (!response) {
			return { ok: false, message: 'Sesi berakhir — silakan login ulang.' };
		}
		const envelope = parseEnvelope(await response.json().catch(() => null));
		if (!envelope.ok) {
			return { ok: false, message: envelope.message || `Gagal menyimpan (${response.status}).` };
		}
		return { ok: true, message: envelope.message || 'Perubahan tersimpan ke API.' };
	} catch {
		return { ok: false, message: 'Tidak dapat terhubung ke API CMS.' };
	} finally {
		clearTimeout(timer);
	}
}

/* ---- master data CRUD (tech stacks + categories) ---- */

/** Koleksi master yang bisa di-CRUD — path API & label tampilan. */
export type MasterCollection = 'tech-stacks' | 'post-categories' | 'project-categories';

/** Payload tulis item master — `role` hanya untuk tech stack. */
export interface MasterItemPayload {
	slug?: string;
	name?: string;
	role?: string;
}

/**
 * Buat item master baru (`POST /tech-stacks | /categories/:kind`).
 * `name` otomatis di-slug-kan bila `slug` kosong; `role` opsional (tech stack
 * saja). Fail-safe: tidak melempar.
 */
export async function createMasterItem(
	collection: MasterCollection,
	item: { slug: string; name: string; role?: string },
	session: AdminSession
): Promise<PushResult> {
	return masterMutation(collection, 'POST', '', item, session);
}

/** Perbarui item master (`PUT /tech-stacks/:slug | /categories/:kind/:slug`). */
export async function updateMasterItem(
	collection: MasterCollection,
	slug: string,
	item: { slug?: string; name?: string; role?: string },
	session: AdminSession
): Promise<PushResult> {
	return masterMutation(collection, 'PUT', slug, item, session);
}

/** Hapus item master (`DELETE /tech-stacks/:slug | /categories/:kind/:slug`). */
export async function deleteMasterItem(
	collection: MasterCollection,
	slug: string,
	session: AdminSession
): Promise<PushResult> {
	return masterMutation(collection, 'DELETE', slug, undefined, session);
}

function masterPath(collection: MasterCollection, slug: string): string {
	const kind =
		collection === 'post-categories'
			? 'post'
			: collection === 'project-categories'
				? 'project'
				: '';
	const base = collection === 'tech-stacks' ? '/tech-stacks' : `/categories/${kind}-categories`;
	return slug ? `${base}/${slug}` : base;
}

async function masterMutation(
	collection: MasterCollection,
	method: 'POST' | 'PUT' | 'DELETE',
	slug: string,
	body: MasterItemPayload | undefined,
	session: AdminSession
): Promise<PushResult> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
	try {
		const headers: Record<string, string> = { accept: 'application/json' };
		if (body !== undefined) headers['content-type'] = 'application/json';
		const response = await authedFetch(
			session,
			`${apiBaseUrl()}/api/v1/portfolio${masterPath(collection, slug)}`,
			{
				method,
				headers,
				...(body !== undefined ? { body: JSON.stringify(body) } : {}),
				signal: controller.signal
			}
		);
		if (!response) {
			return { ok: false, message: 'Sesi berakhir — silakan login ulang.' };
		}
		const envelope = parseEnvelope(await response.json().catch(() => null));
		if (!envelope.ok) {
			return { ok: false, message: envelope.message || `Gagal (${response.status}).` };
		}
		return { ok: true, message: envelope.message || 'Berhasil disimpan.' };
	} catch {
		return { ok: false, message: 'Tidak dapat terhubung ke API CMS.' };
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Slug otomatis dari nama (kebab-case). Dipakai form tambah master data.
 */
export function slugify(name: string): string {
	return name
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export type { MasterItem };
