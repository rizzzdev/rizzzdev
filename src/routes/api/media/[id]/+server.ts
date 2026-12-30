import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { mediaService, fileStorageService, auditLogService } from '$lib/container';
import { updateMediaMetadataSchema } from '$lib/modules/media';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
	if (!locals.adminSession) {
		return json({ success: false, message: 'Unauthorized' }, { status: 401 });
	}

	const mediaId = params.id;
	if (!mediaId) {
		return json({ success: false, message: 'ID media wajib diisi.' }, { status: 400 });
	}

	try {
		const rawBody = await request.json();
		const validationResult = updateMediaMetadataSchema.safeParse(rawBody);
		if (!validationResult.success) {
			return json(
				{
					success: false,
					message: validationResult.error.issues[0]?.message ?? 'Metadata tidak valid.'
				},
				{ status: 400 }
			);
		}

		const updatedAsset = await mediaService.updateAssetMetadata(
			mediaId,
			validationResult.data,
			locals.adminSession.username
		);

		await auditLogService.recordLog({
			action: 'UPDATE',
			entityType: 'MEDIA',
			entityId: mediaId,
			lang: 'EN',
			actorId: locals.adminSession.username,
			payload: { ...validationResult.data }
		});

		return json({ success: true, asset: updatedAsset });
	} catch (errorInstance: unknown) {
		const errorMessage =
			errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui metadata media.';
		return json({ success: false, message: errorMessage }, { status: 400 });
	}
};

export const DELETE: RequestHandler = async ({ params, url, locals }) => {
	if (!locals.adminSession) {
		return json({ success: false, message: 'Unauthorized' }, { status: 401 });
	}

	const mediaId = params.id;
	if (!mediaId) {
		return json({ success: false, message: 'ID media wajib diisi.' }, { status: 400 });
	}

	const forceDelete = url.searchParams.get('force') === 'true';

	try {
		const { deletedAsset, usages } = await mediaService.deleteAsset(
			mediaId,
			locals.adminSession.username,
			forceDelete
		);

		await fileStorageService.removeThumbnail(deletedAsset.url);

		await auditLogService.recordLog({
			action: 'DELETE',
			entityType: 'MEDIA',
			entityId: mediaId,
			lang: 'EN',
			actorId: locals.adminSession.username,
			payload: {
				url: deletedAsset.url,
				filename: deletedAsset.filename,
				forceDelete,
				usageCount: usages.length
			}
		});

		return json({ success: true, deletedId: mediaId });
	} catch (errorInstance: unknown) {
		const errorMessage =
			errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus aset media.';
		return json({ success: false, message: errorMessage }, { status: 409 });
	}
};
