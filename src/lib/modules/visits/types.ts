import type { Lang, VisitSource } from '$lib/db';

export interface VisitRecord {
	id: string;
	ipAddress: string;
	path: string;
	referrer: string;
	source: VisitSource;
	countryCode: string;
	countryName: string;
	userAgent: string;
	lang: Lang;
	createdAt: Date;
}

export interface VisitStatsSummary {
	totalVisits: number;
	directVisits: number;
	searchVisits: number;
	socialVisits: number;
	referralVisits: number;
	recentVisits: VisitRecord[];
}
