import { prisma, type Visit } from '$lib/db';
import type {
	VisitPort,
	VisitRecord,
	VisitStatsSummary,
	RecordVisitInput
} from '$lib/modules/visits';

function toVisitRecord(entity: Visit): VisitRecord {
	return {
		id: entity.id,
		ipAddress: entity.ipAddress,
		path: entity.path,
		referrer: entity.referrer,
		source: entity.source,
		countryCode: entity.countryCode,
		countryName: entity.countryName,
		userAgent: entity.userAgent,
		lang: entity.lang,
		createdAt: entity.createdAt
	};
}

export class PrismaVisitAdapter implements VisitPort {
	async recordVisit(visitInput: RecordVisitInput): Promise<VisitRecord> {
		const createdVisit = await prisma.visit.create({
			data: {
				ipAddress: visitInput.ipAddress ?? '',
				path: visitInput.path ?? '/',
				referrer: visitInput.referrer ?? '',
				source: visitInput.source ?? 'DIRECT',
				countryCode: visitInput.countryCode ?? '',
				countryName: visitInput.countryName ?? '',
				userAgent: visitInput.userAgent ?? '',
				lang: visitInput.lang ?? 'EN'
			}
		});

		return toVisitRecord(createdVisit);
	}

	async listRecent(limitCount = 20): Promise<VisitRecord[]> {
		const visitEntities = await prisma.visit.findMany({
			take: limitCount,
			orderBy: { createdAt: 'desc' }
		});

		return visitEntities.map(toVisitRecord);
	}

	async getStatsSummary(): Promise<VisitStatsSummary> {
		const [totalVisits, directVisits, searchVisits, socialVisits, referralVisits, recentEntities] =
			await Promise.all([
				prisma.visit.count(),
				prisma.visit.count({ where: { source: 'DIRECT' } }),
				prisma.visit.count({ where: { source: 'SEARCH' } }),
				prisma.visit.count({ where: { source: 'SOCIAL' } }),
				prisma.visit.count({ where: { source: 'REFERRAL' } }),
				prisma.visit.findMany({
					take: 10,
					orderBy: { createdAt: 'desc' }
				})
			]);

		return {
			totalVisits,
			directVisits,
			searchVisits,
			socialVisits,
			referralVisits,
			recentVisits: recentEntities.map(toVisitRecord)
		};
	}
}
