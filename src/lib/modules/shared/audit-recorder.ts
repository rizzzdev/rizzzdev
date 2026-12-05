export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'SAVE' | 'UPLOAD';
export type AuditEntityType = 'SERVICE' | 'PROJECT' | 'POST' | 'CONTENT' | 'THUMBNAIL';
export type ContentLang = 'EN' | 'ID';

export interface AuditRecorderPort {
	recordAuditEntry(entry: {
		action: AuditAction;
		entityType: AuditEntityType;
		entityId: string;
		lang: ContentLang;
		actorId: string;
		payload: Record<string, unknown>;
	}): void;
}
