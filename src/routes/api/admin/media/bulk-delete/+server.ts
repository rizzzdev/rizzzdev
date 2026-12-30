import { json } from '@sveltejs/kit';
import { z } from 'zod';
import type { RequestHandler } from './$types';
import { auditLogService, fileStorageService, mediaService } from '$lib/container';
import { bulkDeleteIdsSchema, dedupeIds } from '$lib/modules/shared';

const mediaBulkDeleteSchema = bulkDeleteIdsSchema.extend({
	force: z.boolean().optional().default(false)
});

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.adminSession) {
		return json({ success: false, message: 'Unauthorized' }, { status: 401 });
	}

	let rawBody: unknown;
	try {
		rawBody = await request.json();
	} catch {
		return json({ success: false, message: 'Body JSON tidak valid.' }, { status: 400 });
	}

	const parsed = mediaBulkDeleteSchema.safeParse(rawBody);
	if (!parsed.success) {
		return json(
			{
				success: false,
				message: parsed.error.issues[0]?.message ?? 'Payload bulk delete media tidak valid.'
			},
			{ status: 400 }
		);
	}

	const uniqueIds = dedupeIds(parsed.data.ids);
	const actorUsername = locals.adminSession.username;

	try {
		const result = await mediaService.deleteAssetsBulk(
			uniqueIds,
			actorUsername,
			parsed.data.force
		);

		if (result.status === 'blocked') {
			return json(
				{
					success: false,
					code: 'MEDIA_IN_USE',
					message: `${result.blockedAssets.length} aset media masih digunakan di konten. Konfirmasi hapus paksa jika tetap ingin menghapus.`,
					blockedAssets: result.blockedAssets.map((assetItem) => ({
						id: assetItem.id,
						filename: assetItem.filename,
						url: assetItem.url,
						usageCount: assetItem.usages.length,
						usages: assetItem.usages.slice(0, 3).map((usageRef) => usageRef.title)
					}))
				},
				{ status: 409 }
			);
		}

		// Soft delete di DB sudah dilakukan via updateMany; hapus file fisiknya di disk
		await Promise.all(
			result.deletedAssets.map((deletedAsset) => fileStorageService.removeThumbnail(deletedAsset.url))
		);

		if (result.deletedAssets.length > 0) {
			await auditLogService.recordLogsBatch(
				result.deletedAssets.map((deletedAsset) => ({
					action: 'DELETE',
					entityType: 'MEDIA',
					entityId: deletedAsset.id,
					lang: 'EN',
					actorId: actorUsername,
					payload: {
						bulk: true,
						deletedCount: result.deletedAssets.length,
						url: deletedAsset.url,
						filename: deletedAsset.filename,
						forceDelete: parsed.data.force,
						usageCount: (result.usagesByUrl[deletedAsset.url] ?? []).length
					}
				}))
			);
		}

		return json({
			success: true,
			deletedCount: result.deletedAssets.length,
			deletedIds: result.deletedAssets.map((item) => item.id)
		});
	} catch (errorInstance: unknown) {
		const message =
			errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus media secara massal.';
		return json({ success: false, message }, { status: 400 });
	}
};
