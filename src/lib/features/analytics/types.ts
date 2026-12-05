export type InquiryStatus = 'new' | 'read' | 'replied';

export interface InquiryItem {
	id: string;
	name: string;
	email: string;
	subject: string;
	message: string;
	status: InquiryStatus;
	lang: 'en' | 'id';
	createdAt: string;
}

/** Satu titik trend harian — dikonsumsi chart SVG. */
export interface TrendPoint {
	day: string;
	visits: number;
	unique: number;
}

/** Breakdown sumber kunjungan (direct/search/social/referral). */
export interface SourceBreakdown {
	name: string;
	visits: number;
	percent: number;
}

/** Breakdown negara pengunjung (dari geoip-lite di API). */
export interface CountryBreakdown {
	code: string;
	name: string;
	visits: number;
	percent: number;
}

export interface VisitorTotals {
	visits: number;
	uniqueVisitors: number;
	todayVisits: number;
	pageViews: number;
}

/** Ringkasan analytics satu rentang hari — dashboard admin. */
export interface VisitorSummary {
	rangeDays: number;
	totals: VisitorTotals;
	trend: TrendPoint[];
	sources: SourceBreakdown[];
	countries: CountryBreakdown[];
}

export interface InquiryListResult {
	items: InquiryItem[];
	total: number;
}

/** Hasil operasi tulis inquiry — fail-safe, untuk status UI. */
export interface InquiryMutationResult {
	ok: boolean;
	message: string;
}
