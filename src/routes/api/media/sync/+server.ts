import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStorageService, mediaService, auditLogService } from '$lib/container';

export const POST: RequestHandler = async ({ locals }) => {
	if (!locals.adminSession) {
		return json({ success: false, message: 'Unauthorized' }, { status: 401 });
	}

	const storedImages = await fileStorageService.inspectStoredImages();
	const syncResult = await mediaService.syncStoredImages(
		storedImages,
		locals.adminSession.username
	);

	if (syncResult.importedCount > 0) {
		await auditLogService.recordLog({
			action: 'UPLOAD',
			entityType: 'MEDIA',
			entityId: 'sync-uploads',
			lang: 'EN',
			actorId: locals.adminSession.username,
			payload: {
				importedCount: syncResult.importedCount,
				urls: syncResult.assets.map((assetItem) => assetItem.url)
			}
		});
	}

	return json({
		success: true,
		importedCount: syncResult.importedCount,
		items: syncResult.assets
	});
};
