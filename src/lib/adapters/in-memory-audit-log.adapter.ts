import type { AuditAction, AuditEntityType } from '$lib/db';
import type { AuditLogPort, AuditLogRecord, CreateAuditLogInput } from '$lib/modules/audit-logs';

export class InMemoryAuditLogAdapter implements AuditLogPort {
	private records: AuditLogRecord[] = [
		{
			id: 'audit-01',
			action: 'CREATE',
			entityType: 'SERVICE',
			entityId: 'srv-01-en',
			lang: 'EN',
			actorId: 'user-seed-admin-01',
			payload: { title: 'Custom Web Applications', slug: 'custom-web-applications' },
			createdAt: new Date(Date.now() - 1000 * 60 * 120)
		},
		{
			id: 'audit-02',
			action: 'CREATE',
			entityType: 'PROJECT',
			entityId: 'proj-01-en',
			lang: 'EN',
			actorId: 'user-seed-admin-01',
			payload: { title: 'rizzzdev Portfolio CMS Platform', selected: true },
			createdAt: new Date(Date.now() - 1000 * 60 * 80)
		},
		{
			id: 'audit-03',
			action: 'UPDATE',
			entityType: 'POST',
			entityId: 'post-01-id',
			lang: 'ID',
			actorId: 'user-seed-admin-01',
			payload: { title: 'Membangun Aplikasi Web Berperforma Tinggi dengan Bun dan SvelteKit 2' },
			createdAt: new Date(Date.now() - 1000 * 60 * 30)
		}
	];

	async log(input: CreateAuditLogInput): Promise<AuditLogRecord> {
		const generatedId = `audit-${Date.now()}`;
		const createdRecord: AuditLogRecord = {
			id: generatedId,
			action: input.action,
			entityType: input.entityType,
			entityId: input.entityId ?? '',
			lang: input.lang ?? 'EN',
			actorId: input.actorId,
			payload: input.payload ?? {},
			createdAt: new Date()
		};

		this.records.unshift(createdRecord);
		return createdRecord;
	}

	async logMany(inputs: CreateAuditLogInput[]): Promise<number> {
		for (const input of inputs) {
			await this.log(input);
		}
		return inputs.length;
	}

	async listRecent(
		limitCount = 50,
		filterAction?: AuditAction,
		filterEntityType?: AuditEntityType
	): Promise<AuditLogRecord[]> {
		return this.records
			.filter((recordItem) => {
				const matchesAction = filterAction ? recordItem.action === filterAction : true;
				const matchesEntity = filterEntityType ? recordItem.entityType === filterEntityType : true;
				return matchesAction && matchesEntity;
			})
			.sort(
				(firstRecord, secondRecord) =>
					secondRecord.createdAt.getTime() - firstRecord.createdAt.getTime()
			)
			.slice(0, limitCount);
	}
}
