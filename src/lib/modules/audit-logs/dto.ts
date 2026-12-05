import type { AuditAction, AuditEntityType, Lang } from '$lib/db';

export interface CreateAuditLogInput {
	action: AuditAction;
	entityType: AuditEntityType;
	entityId?: string;
	lang?: Lang;
	actorId: string;
	payload?: Record<string, unknown>;
}
