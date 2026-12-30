import { json } from '@sveltejs/kit';
import { z } from 'zod';
import type { AuditEntityType } from '$lib/db';
import type { AuthenticatedAdminSession } from '$lib/modules/authentication';
import type { AuditLogService } from '$lib/modules/audit-logs';
import type { BulkDeleteResult } from './soft-delete';

export const bulkDeleteIdsSchema = z.object({
	ids: z
		.array(z.string().trim().min(1, 'ID item tidak valid.'))
		.min(1, 'Pilih minimal 1 item untuk dihapus.')
		.max(100, 'Maksimal 100 item per penghapusan massal.')
});

export function dedupeIds(ids: string[]): string[] {
	return Array.from(new Set(ids));
}

export async function parseBulkDeleteIds(
	request: Request
): Promise<{ ok: true; ids: string[] } | { ok: false; response: Response }> {
	let rawBody: unknown;
	try {
		rawBody = await request.json();
	} catch {
		return {
			ok: false,
			response: json({ success: false, message: 'Body JSON tidak valid.' }, { status: 400 })
		};
	}

	const parsed = bulkDeleteIdsSchema.safeParse(rawBody);
	if (!parsed.success) {
		const message = parsed.error.issues[0]?.message ?? 'Payload bulk delete tidak valid.';
		return {
			ok: false,
			response: json({ success: false, message }, { status: 400 })
		};
	}

	return { ok: true, ids: dedupeIds(parsed.data.ids) };
}

export async function executeStandardBulkDelete(options: {
	request: Request;
	adminSession: AuthenticatedAdminSession | null;
	entityType: AuditEntityType;
	auditLogService: AuditLogService;
	deleteBatch: (ids: string[], actorUsername: string) => Promise<BulkDeleteResult>;
	errorLabel: string;
}): Promise<Response> {
	if (!options.adminSession) {
		return json({ success: false, message: 'Unauthorized' }, { status: 401 });
	}

	const parsed = await parseBulkDeleteIds(options.request);
	if (!parsed.ok) {
		return parsed.response;
	}

	const actorUsername = options.adminSession.username;

	try {
		const result = await options.deleteBatch(parsed.ids, actorUsername);
		if (result.deletedItems.length > 0) {
			await options.auditLogService.recordLogsBatch(
				result.deletedItems.map((deletedItem) => ({
					action: 'DELETE',
					entityType: options.entityType,
					entityId: deletedItem.id,
					lang: deletedItem.lang ?? 'EN',
					actorId: actorUsername,
					payload: {
						bulk: true,
						deletedCount: result.deletedCount,
						label: deletedItem.label,
						...(deletedItem.slug ? { slug: deletedItem.slug } : {})
					}
				}))
			);
		}

		return json({
			success: true,
			deletedCount: result.deletedCount,
			deletedIds: result.deletedItems.map((item) => item.id)
		});
	} catch (errorInstance: unknown) {
		const message =
			errorInstance instanceof Error ? errorInstance.message : options.errorLabel;
		return json({ success: false, message }, { status: 400 });
	}
}
