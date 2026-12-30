import type { RequestHandler } from './$types';
import { auditLogService, projectService } from '$lib/container';
import { executeStandardBulkDelete } from '$lib/modules/shared';

export const POST: RequestHandler = async ({ request, locals }) => {
	return executeStandardBulkDelete({
		request,
		adminSession: locals.adminSession,
		entityType: 'PROJECT',
		auditLogService,
		deleteBatch: (ids, actorUsername) => projectService.deleteProjectsBulk(ids, actorUsername),
		errorLabel: 'Gagal menghapus proyek secara massal.'
	});
};
