import type { AuditAction, AuditEntityType } from '$lib/db';
import type { AuditLogRecord } from './types';
import type { CreateAuditLogInput } from './dto';

export interface AuditLogPort {
	log(input: CreateAuditLogInput): Promise<AuditLogRecord>;
	listRecent(
		limitCount?: number,
		filterAction?: AuditAction,
		filterEntityType?: AuditEntityType
	): Promise<AuditLogRecord[]>;
}
