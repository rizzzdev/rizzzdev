import type { AuditAction, AuditEntityType } from '$lib/db';
import type { AuditLogPort } from './port';
import type { AuditLogRecord } from './types';
import type { CreateAuditLogInput } from './dto';

export class AuditLogRepository {
	constructor(private readonly auditLogAdapter: AuditLogPort) {}

	log(input: CreateAuditLogInput): Promise<AuditLogRecord> {
		return this.auditLogAdapter.log(input);
	}

	logMany(inputs: CreateAuditLogInput[]): Promise<number> {
		return this.auditLogAdapter.logMany(inputs);
	}

	listRecent(
		limitCount?: number,
		filterAction?: AuditAction,
		filterEntityType?: AuditEntityType
	): Promise<AuditLogRecord[]> {
		return this.auditLogAdapter.listRecent(limitCount, filterAction, filterEntityType);
	}
}
