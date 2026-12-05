import type { VisitPort } from './port';
import type { VisitRecord, VisitStatsSummary } from './types';
import type { RecordVisitInput } from './dto';

export class VisitRepository {
	constructor(private readonly visitAdapter: VisitPort) {}

	recordVisit(input: RecordVisitInput): Promise<VisitRecord> {
		return this.visitAdapter.recordVisit(input);
	}

	listRecent(limitCount?: number): Promise<VisitRecord[]> {
		return this.visitAdapter.listRecent(limitCount);
	}

	getStatsSummary(): Promise<VisitStatsSummary> {
		return this.visitAdapter.getStatsSummary();
	}
}
