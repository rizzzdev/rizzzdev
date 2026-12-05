import type { Lang, VisitSource } from '$lib/db';

export interface RecordVisitInput {
	ipAddress?: string;
	path?: string;
	referrer?: string;
	source?: VisitSource;
	countryCode?: string;
	countryName?: string;
	userAgent?: string;
	lang?: Lang;
}
