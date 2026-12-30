import type { RequestHandler } from './$types';
import { auditLogService, postService } from '$lib/container';
import { executeStandardBulkDelete } from '$lib/modules/shared';

export const POST: RequestHandler = async ({ request, locals }) => {
	return executeStandardBulkDelete({
		request,
		adminSession: locals.adminSession,
		entityType: 'POST',
		auditLogService,
		deleteBatch: (ids, actorUsername) => postService.deletePostsBulk(ids, actorUsername),
		errorLabel: 'Gagal menghapus artikel secara massal.'
	});
};
