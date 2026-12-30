import type {
	VisitPort,
	VisitRecord,
	VisitStatsSummary,
	RecordVisitInput
} from '$lib/modules/visits';

export class InMemoryVisitAdapter implements VisitPort {
	private records: VisitRecord[] = [
		{
			id: 'vis-01',
			ipAddress: '180.252.164.21',
			path: '/',
			referrer: 'https://google.co.id',
			source: 'SEARCH',
			countryCode: 'ID',
			countryName: 'Indonesia',
			userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
			lang: 'ID',
			createdAt: new Date(Date.now() - 1000 * 60 * 5)
		},
		{
			id: 'vis-02',
			ipAddress: '54.210.12.98',
			path: '/projects',
			referrer: 'https://github.com/rizzzdev',
			source: 'SOCIAL',
			countryCode: 'US',
			countryName: 'United States',
			userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
			lang: 'EN',
			createdAt: new Date(Date.now() - 1000 * 60 * 18)
		},
		{
			id: 'vis-03',
			ipAddress: '103.253.112.5',
			path: '/services',
			referrer: '',
			source: 'DIRECT',
			countryCode: 'SG',
			countryName: 'Singapore',
			userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
			lang: 'EN',
			createdAt: new Date(Date.now() - 1000 * 60 * 42)
		},
		{
			id: 'vis-04',
			ipAddress: '114.124.200.5',
			path: '/blog',
			referrer: 'https://news.ycombinator.com',
			source: 'REFERRAL',
			countryCode: 'ID',
			countryName: 'Indonesia',
			userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
			lang: 'ID',
			createdAt: new Date(Date.now() - 1000 * 60 * 85)
		},
		{
			id: 'vis-05',
			ipAddress: '202.80.216.4',
			path: '/',
			referrer: '',
			source: 'DIRECT',
			countryCode: 'ID',
			countryName: 'Indonesia',
			userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
			lang: 'ID',
			createdAt: new Date(Date.now() - 1000 * 60 * 140)
		}
	];

	async recordVisit(input: RecordVisitInput): Promise<VisitRecord> {
		const generatedId = `vis-${Date.now()}`;
		const createdRecord: VisitRecord = {
			id: generatedId,
			ipAddress: input.ipAddress ?? '',
			path: input.path ?? '/',
			referrer: input.referrer ?? '',
			source: input.source ?? 'DIRECT',
			countryCode: input.countryCode ?? 'ID',
			countryName: input.countryName ?? 'Indonesia',
			userAgent: input.userAgent ?? '',
			lang: input.lang ?? 'EN',
			createdAt: new Date()
		};

		this.records.unshift(createdRecord);
		return createdRecord;
	}

	async listRecent(limitCount = 50): Promise<VisitRecord[]> {
		return this.records
			.slice()
			.sort(
				(firstRecord, secondRecord) =>
					secondRecord.createdAt.getTime() - firstRecord.createdAt.getTime()
			)
			.slice(0, limitCount);
	}

	async getStatsSummary(): Promise<VisitStatsSummary> {
		const totalVisits = this.records.length;
		const directVisits = this.records.filter((recordItem) => recordItem.source === 'DIRECT').length;
		const searchVisits = this.records.filter((recordItem) => recordItem.source === 'SEARCH').length;
		const socialVisits = this.records.filter((recordItem) => recordItem.source === 'SOCIAL').length;
		const referralVisits = this.records.filter(
			(recordItem) => recordItem.source === 'REFERRAL'
		).length;

		return {
			totalVisits,
			directVisits,
			searchVisits,
			socialVisits,
			referralVisits,
			recentVisits: await this.listRecent(10)
		};
	}
}
