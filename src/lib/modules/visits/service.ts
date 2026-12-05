import type { VisitRepository } from './repository';
import type { VisitRecord, VisitStatsSummary } from './types';
import type { RecordVisitInput } from './dto';

export class VisitService {
	constructor(private readonly visitRepository: VisitRepository) {}

	async trackVisit(input: RecordVisitInput): Promise<VisitRecord> {
		return this.visitRepository.recordVisit(input);
	}

	async getRecentVisits(limitCount = 50): Promise<VisitRecord[]> {
		return this.visitRepository.listRecent(limitCount);
	}

	async getAnalyticsSummary(): Promise<VisitStatsSummary> {
		return this.visitRepository.getStatsSummary();
	}
}
