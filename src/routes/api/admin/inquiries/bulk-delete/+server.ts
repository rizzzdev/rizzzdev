import type { RequestHandler } from './$types';
import { auditLogService, contactInquiryService } from '$lib/container';
import { executeStandardBulkDelete } from '$lib/modules/shared';

export const POST: RequestHandler = async ({ request, locals }) => {
	return executeStandardBulkDelete({
		request,
		adminSession: locals.adminSession,
		entityType: 'INQUIRY',
		auditLogService,
		deleteBatch: (ids, actorUsername) =>
			contactInquiryService.deleteInquiriesBulk(ids, actorUsername),
		errorLabel: 'Gagal menghapus pesan inquiry secara massal.'
	});
};
