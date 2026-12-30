import { prisma, type AuditAction, type AuditEntityType, type AuditLog } from '$lib/db';
import type { AuditLogPort, AuditLogRecord, CreateAuditLogInput } from '$lib/modules/audit-logs';

function toPayloadRecord(jsonValue: unknown): Record<string, unknown> {
	if (typeof jsonValue === 'object' && jsonValue !== null && !Array.isArray(jsonValue)) {
		return jsonValue as Record<string, unknown>;
	}
	return {};
}

function toAuditLogRecord(entity: AuditLog): AuditLogRecord {
	return {
		id: entity.id,
		action: entity.action,
		entityType: entity.entityType,
		entityId: entity.entityId,
		lang: entity.lang,
		actorId: entity.actorId,
		payload: toPayloadRecord(entity.payload),
		createdAt: entity.createdAt
	};
}

export class PrismaAuditLogAdapter implements AuditLogPort {
	async log(auditLogInput: CreateAuditLogInput): Promise<AuditLogRecord> {
		const createdAuditLog = await prisma.auditLog.create({
			data: {
				action: auditLogInput.action,
				entityType: auditLogInput.entityType,
				entityId: auditLogInput.entityId ?? '',
				lang: auditLogInput.lang ?? 'EN',
				actorId: auditLogInput.actorId ?? '',
				payload: (auditLogInput.payload ?? {}) as import('$lib/db').Prisma.InputJsonValue
			}
		});

		return toAuditLogRecord(createdAuditLog);
	}

	async logMany(auditLogInputs: CreateAuditLogInput[]): Promise<number> {
		if (auditLogInputs.length === 0) {
			return 0;
		}
		const result = await prisma.auditLog.createMany({
			data: auditLogInputs.map((auditLogInput) => ({
				action: auditLogInput.action,
				entityType: auditLogInput.entityType,
				entityId: auditLogInput.entityId ?? '',
				lang: auditLogInput.lang ?? 'EN',
				actorId: auditLogInput.actorId ?? '',
				payload: (auditLogInput.payload ?? {}) as import('$lib/db').Prisma.InputJsonValue
			}))
		});
		return result.count;
	}

	async listRecent(
		limitCount = 50,
		filterAction?: AuditAction,
		filterEntityType?: AuditEntityType
	): Promise<AuditLogRecord[]> {
		const whereClause = {
			...(filterAction ? { action: filterAction } : {}),
			...(filterEntityType ? { entityType: filterEntityType } : {})
		};

		const auditLogEntities = await prisma.auditLog.findMany({
			where: whereClause,
			take: limitCount,
			orderBy: { createdAt: 'desc' }
		});

		const rawActorIds = Array.from(
			new Set(
				auditLogEntities
					.map((entity) => entity.actorId)
					.filter((actorId) => actorId.length > 0)
			)
		);

		const actorUsernameById = new Map<string, string>();
		if (rawActorIds.length > 0) {
			const matchedUsers = await prisma.user.findMany({
				where: { id: { in: rawActorIds } },
				select: { id: true, username: true }
			});
			for (const matchedUser of matchedUsers) {
				actorUsernameById.set(matchedUser.id, matchedUser.username);
			}
		}

		return auditLogEntities.map((entity) => {
			const record = toAuditLogRecord(entity);
			return {
				...record,
				actorId: actorUsernameById.get(record.actorId) ?? record.actorId
			};
		});
	}
}
