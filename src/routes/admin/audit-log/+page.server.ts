import type { PageServerLoad } from './$types';
import type { AuditAction, AuditEntityType } from '$lib/db';
import { auditLogService } from '$lib/container';

export const load: PageServerLoad = async ({ url }) => {
	const actionParam = url.searchParams.get('action') as AuditAction | null;
	const entityTypeParam = url.searchParams.get('entityType') as AuditEntityType | null;

	const allLogs = await auditLogService.getRecentLogs(100);
	const auditLogs = await auditLogService.getRecentLogs(
		100,
		actionParam ?? undefined,
		entityTypeParam ?? undefined
	);

	const counts = {
		total: allLogs.length,
		create: allLogs.filter((logItem) => logItem.action === 'CREATE').length,
		update: allLogs.filter((logItem) => logItem.action === 'UPDATE').length,
		delete: allLogs.filter((logItem) => logItem.action === 'DELETE').length
	};

	return {
		auditLogs,
		currentAction: actionParam ?? 'ALL',
		currentEntityType: entityTypeParam ?? 'ALL',
		counts
	};
};
