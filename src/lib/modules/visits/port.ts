import type { VisitRecord, VisitStatsSummary } from './types';
import type { RecordVisitInput } from './dto';

export interface VisitPort {
	recordVisit(input: RecordVisitInput): Promise<VisitRecord>;
	listRecent(limitCount?: number): Promise<VisitRecord[]>;
	getStatsSummary(): Promise<VisitStatsSummary>;
}
