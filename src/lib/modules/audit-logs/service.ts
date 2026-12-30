import type { AuditAction, AuditEntityType } from '$lib/db';
import type { AuditLogRepository } from './repository';
import type { AuditLogRecord } from './types';
import type { CreateAuditLogInput } from './dto';

export class AuditLogService {
	constructor(private readonly auditLogRepository: AuditLogRepository) {}

	async recordLog(input: CreateAuditLogInput): Promise<AuditLogRecord> {
		return this.auditLogRepository.log(input);
	}

	async recordLogsBatch(inputs: CreateAuditLogInput[]): Promise<number> {
		if (inputs.length === 0) {
			return 0;
		}
		return this.auditLogRepository.logMany(inputs);
	}

	async getRecentLogs(
		limitCount = 50,
		filterAction?: AuditAction,
		filterEntityType?: AuditEntityType
	): Promise<AuditLogRecord[]> {
		return this.auditLogRepository.listRecent(limitCount, filterAction, filterEntityType);
	}
}
