import { apiBaseUrl, fetchWithTimeout, isRecord, parseEnvelope, type JsonValue } from '../api';
import type { AdminSession } from '../api';
import type {
	CountryBreakdown,
	InquiryItem,
	InquiryListResult,
	InquiryMutationResult,
	InquiryStatus,
	SourceBreakdown,
	TrendPoint,
	VisitorSummary
} from './types';

const REQUEST_TIMEOUT_MS = 8000;

const isNumber = (value: JsonValue): value is number => typeof value === 'number';

const parseInquiryItem = (value: JsonValue): InquiryItem | null => {
	if (!isRecord(value)) return null;
	const { id, name, email, subject, message, status, lang, createdAt } = value;
	if (typeof id !== 'string' || typeof name !== 'string' || typeof email !== 'string') return null;
	if (typeof subject !== 'string' || typeof message !== 'string') return null;
	if (status !== 'new' && status !== 'read' && status !== 'replied') return null;
	if (lang !== 'en' && lang !== 'id') return null;
	if (typeof createdAt !== 'string') return null;
	return { id, name, email, subject, message, status, lang, createdAt };
};

/** Item breakdown sumber/negara yang sudah tervalidasi bentuknya. */
type BreakdownItem = Record<string, JsonValue> & { visits: number; percent: number };

const isBreakdownItem = (item: JsonValue): item is BreakdownItem =>
	isRecord(item) && isNumber(item.visits) && isNumber(item.percent);

/** Parse breakdown sumber/negara `{ name|code, name, visits, percent }[]`. */
function parseBreakdown(
	value: JsonValue,
	kind: 'source' | 'country'
): SourceBreakdown[] | CountryBreakdown[] | null {
	if (!Array.isArray(value)) return null;
	const items = value.filter(isBreakdownItem);
	if (items.length !== value.length) return null;
	if (kind === 'country') {
		return items.map((item) => ({
			code: typeof item.code === 'string' ? item.code : '',
			name: typeof item.name === 'string' ? item.name : '',
			visits: item.visits,
			percent: item.percent
		})) as CountryBreakdown[];
	}
	return items.map((item) => ({
		name: typeof item.name === 'string' ? item.name : '',
		visits: item.visits,
		percent: item.percent
	})) as SourceBreakdown[];
}

/** Item trend harian yang sudah tervalidasi bentuknya. */
type TrendItem = Record<string, JsonValue> & { visits: number; unique: number; day: string };

const isTrendItem = (item: JsonValue): item is TrendItem =>
	isRecord(item) && isNumber(item.visits) && isNumber(item.unique) && typeof item.day === 'string';

const parseTrend = (value: JsonValue): TrendPoint[] | null => {
	if (!Array.isArray(value)) return null;
	const items = value.filter(isTrendItem);
	if (items.length !== value.length) return null;
	return items.map((item) => ({
		day: item.day,
		visits: item.visits,
		unique: item.unique
	})) as TrendPoint[];
};

/** Validasi struktural envelope → VisitorSummary (fail-safe: null). */
function parseVisitorSummary(value: JsonValue): VisitorSummary | null {
	const envelope = parseEnvelope(value);
	if (!envelope.ok) return null;
	const data = envelope.data;
	if (!isRecord(data) || !isRecord(data.totals)) return null;
	const totals = data.totals;
	const visits = totals.visits;
	const uniqueVisitors = totals.uniqueVisitors;
	const todayVisits = totals.todayVisits;
	const pageViews = totals.pageViews;
	if (
		!isNumber(visits) ||
		!isNumber(uniqueVisitors) ||
		!isNumber(todayVisits) ||
		!isNumber(pageViews)
	) {
		return null;
	}
	const trend = parseTrend(data.trend);
	const sources = parseBreakdown(data.sources, 'source');
	const countries = parseBreakdown(data.countries, 'country');
	if (!trend || !sources || !countries) return null;
	return {
		rangeDays: isNumber(data.rangeDays) ? data.rangeDays : 30,
		totals: { visits, uniqueVisitors, todayVisits, pageViews },
		trend,
		sources: sources as SourceBreakdown[],
		countries: countries as CountryBreakdown[]
	};
} /**
 * Validasi struktural envelope → InquiryListResult (fail-safe: null).
 * Bentuk API: `data` adalah array item langsung, `pagination` sibling di
 * level envelope (`{ error, statusCode, message, data: [], pagination }`).
 */
function parseInquiryList(value: JsonValue): InquiryListResult | null {
	const envelope = parseEnvelope(value);
	if (!envelope.ok || !Array.isArray(envelope.data)) return null;
	const items = envelope.data.map(parseInquiryItem);
	if (items.some((item) => item === null)) return null;
	let total = items.length;
	if (isRecord(value)) {
		const pagination = value.pagination;
		if (isRecord(pagination) && isNumber(pagination.totalData)) {
			total = pagination.totalData;
		}
	}
	return { items: items as InquiryItem[], total };
}

/**
 * Ambil ringkasan visitors dari API (`GET /analytics/summary?days=`).
 * Fail-safe: tidak melempar — null saat API mati / bentuk tidak valid.
 */
export async function fetchVisitorSummary(
	session: AdminSession,
	days: number = 30
): Promise<VisitorSummary | null> {
	const response = await fetchWithTimeout(
		fetch,
		`${apiBaseUrl()}/api/v1/portfolio/analytics/summary?days=${days}`,
		{ headers: { accept: 'application/json', authorization: `Bearer ${session.accessToken}` } },
		REQUEST_TIMEOUT_MS
	);
	if (!response) return null;
	return parseVisitorSummary(await response.json());
}

/**
 * Ambil daftar inquiry (`GET /inquiries?page=&limit=&status=`).
 * Fail-safe: null saat gagal.
 */
export async function fetchInquiries(
	session: AdminSession,
	page: number = 1,
	limit: number = 100,
	status?: InquiryStatus
): Promise<InquiryListResult | null> {
	const query = new URLSearchParams({ page: String(page), limit: String(limit) });
	if (status) query.set('status', status);
	const response = await fetchWithTimeout(
		fetch,
		`${apiBaseUrl()}/api/v1/portfolio/inquiries?${query.toString()}`,
		{ headers: { accept: 'application/json', authorization: `Bearer ${session.accessToken}` } },
		REQUEST_TIMEOUT_MS
	);
	if (!response) return null;
	return parseInquiryList(await response.json());
}

/** Ubah status inquiry (`PATCH /inquiries/:id/status`). Fail-safe. */
export async function updateInquiryStatus(
	session: AdminSession,
	id: string,
	status: InquiryStatus
): Promise<InquiryMutationResult> {
	return inquiryMutation(session, `/inquiries/${id}/status`, 'PATCH', { status });
}

/** Hapus inquiry (`DELETE /inquiries/:id`). Fail-safe. */
export async function deleteInquiry(
	session: AdminSession,
	id: string
): Promise<InquiryMutationResult> {
	return inquiryMutation(session, `/inquiries/${id}`, 'DELETE', undefined);
}

async function inquiryMutation(
	session: AdminSession,
	path: string,
	method: 'PATCH' | 'DELETE',
	body: { status: InquiryStatus } | undefined
): Promise<InquiryMutationResult> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
	try {
		const headers: Record<string, string> = {
			accept: 'application/json',
			authorization: `Bearer ${session.accessToken}`
		};
		if (body !== undefined) headers['content-type'] = 'application/json';
		const response = await fetch(`${apiBaseUrl()}/api/v1/portfolio${path}`, {
			method,
			headers,
			...(body !== undefined ? { body: JSON.stringify(body) } : {}),
			signal: controller.signal
		});
		if (response.status === 401) {
			return { ok: false, message: 'Sesi berakhir — silakan login ulang.' };
		}
		const envelope = parseEnvelope(await response.json().catch(() => null));
		if (!envelope.ok) {
			return { ok: false, message: envelope.message || `Gagal (${response.status}).` };
		}
		return { ok: true, message: envelope.message || 'Berhasil.' };
	} catch {
		return { ok: false, message: 'Tidak dapat terhubung ke API CMS.' };
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Kirim tracking kunjungan halaman (`POST /analytics/visits`, publik).
 * Referrer same-origin dibuang (navigasi internal = direct). Fail-safe: tidak
 * pernah melempar; gagal senyap agar tidak mengganggu pengalaman pengunjung.
 */
export async function trackPageVisit(
	path: string,
	referrer: string,
	lang: 'en' | 'id'
): Promise<void> {
	try {
		const referrerValue =
			typeof document !== 'undefined' && referrer.startsWith(document.location.origin)
				? ''
				: referrer;
		await fetch(`${apiBaseUrl()}/api/v1/portfolio/analytics/visits`, {
			method: 'POST',
			headers: { 'content-type': 'application/json', accept: 'application/json' },
			body: JSON.stringify({ path, referrer: referrerValue, lang }),
			signal: AbortSignal.timeout(4000)
		});
	} catch {
		// tracking gagal — tidak memengaruhi halaman
	}
}
