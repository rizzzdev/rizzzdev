import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStorageService, auditLogService } from '$lib/container';

export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		const formData = await request.formData();
		const uploadedFile = formData.get('file');

		if (!uploadedFile || !(uploadedFile instanceof File)) {
			throw error(400, 'File tidak ditemukan dalam form upload.');
		}

		const fileBuffer = new Uint8Array(await uploadedFile.arrayBuffer());
		const fileUrl = await fileStorageService.uploadThumbnail(
			uploadedFile.name,
			uploadedFile.type,
			fileBuffer
		);

		const actorId = locals.adminSession?.userId ?? 'admin';
		await auditLogService.recordLog({
			action: 'UPLOAD',
			entityType: 'THUMBNAIL',
			entityId: fileUrl,
			lang: 'EN',
			actorId,
			payload: {
				filename: uploadedFile.name,
				mimeType: uploadedFile.type,
				sizeBytes: uploadedFile.size,
				url: fileUrl
			}
		});

		return json({
			success: true,
			url: fileUrl,
			filename: uploadedFile.name
		});
	} catch (errorInstance: unknown) {
		const errorMessage =
			errorInstance instanceof Error ? errorInstance.message : 'Gagal mengunggah file.';
		throw error(400, errorMessage);
	}
};
