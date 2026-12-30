import type { RequestHandler } from './$types';
import { auditLogService, serviceService } from '$lib/container';
import { executeStandardBulkDelete } from '$lib/modules/shared';

export const POST: RequestHandler = async ({ request, locals }) => {
	return executeStandardBulkDelete({
		request,
		adminSession: locals.adminSession,
		entityType: 'SERVICE',
		auditLogService,
		deleteBatch: (ids, actorUsername) => serviceService.deleteServicesBulk(ids, actorUsername),
		errorLabel: 'Gagal menghapus layanan secara massal.'
	});
};
