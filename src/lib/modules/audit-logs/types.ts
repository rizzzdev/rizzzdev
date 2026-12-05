import type { AuditAction, AuditEntityType, Lang } from '$lib/db';

export interface AuditLogRecord {
	id: string;
	action: AuditAction;
	entityType: AuditEntityType;
	entityId: string;
	lang: Lang;
	actorId: string;
	payload: Record<string, unknown>;
	createdAt: Date;
}
