import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStorageService, mediaService, auditLogService } from '$lib/container';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.adminSession) {
		return json({ success: false, message: 'Unauthorized. Silakan login sebagai admin.' }, { status: 401 });
	}

	try {
		const formData = await request.formData();
		const uploadedFile = formData.get('file');

		if (!uploadedFile || !(uploadedFile instanceof File)) {
			return json({ success: false, message: 'File tidak ditemukan dalam form upload.' }, { status: 400 });
		}

		const customAlt = formData.get('alt')?.toString().trim() ?? '';
		const fileBuffer = new Uint8Array(await uploadedFile.arrayBuffer());
		const preparedImage = await fileStorageService.prepareWebpUpload(
			uploadedFile.name,
			uploadedFile.type,
			fileBuffer
		);

		const existingAsset = await mediaService.findDuplicateBySha256(preparedImage.sha256Hash);
		if (existingAsset) {
			return json(
				{
					success: true,
					deduplicated: true,
					asset: existingAsset,
					url: existingAsset.url,
					filename: existingAsset.filename,
					width: existingAsset.width,
					height: existingAsset.height,
					sizeBytes: existingAsset.sizeBytes,
					originalSizeBytes: preparedImage.originalSizeBytes
				},
				{ status: 200 }
			);
		}

		const uploadedResult = await fileStorageService.savePreparedWebp(preparedImage);
		const actorId = locals.adminSession.username;
		const registeredAsset = await mediaService.registerAsset(
			{
				filename: uploadedResult.filename,
				url: uploadedResult.url,
				mimeType: uploadedResult.mimeType,
				sizeBytes: uploadedResult.sizeBytes,
				width: uploadedResult.width,
				height: uploadedResult.height,
				defaultAlt: customAlt,
				sha256Hash: uploadedResult.sha256Hash
			},
			actorId
		);

		await auditLogService.recordLog({
			action: 'UPLOAD',
			entityType: 'MEDIA',
			entityId: registeredAsset.id,
			lang: 'EN',
			actorId,
			payload: {
				originalFilename: uploadedFile.name,
				storedFilename: uploadedResult.filename,
				detectedInputFormat: uploadedResult.detectedInputFormat,
				mimeType: uploadedResult.mimeType,
				originalSizeBytes: uploadedResult.originalSizeBytes,
				sizeBytes: uploadedResult.sizeBytes,
				width: uploadedResult.width,
				height: uploadedResult.height,
				sha256Hash: uploadedResult.sha256Hash,
				url: uploadedResult.url
			}
		});

		return json(
			{
				success: true,
				deduplicated: false,
				asset: registeredAsset,
				url: uploadedResult.url,
				filename: uploadedResult.filename,
				width: uploadedResult.width,
				height: uploadedResult.height,
				sizeBytes: uploadedResult.sizeBytes,
				originalSizeBytes: uploadedResult.originalSizeBytes
			},
			{ status: 201 }
		);
	} catch (errorInstance: unknown) {
		const errorMessage =
			errorInstance instanceof Error ? errorInstance.message : 'Gagal mengunggah file.';
		return json({ success: false, message: errorMessage }, { status: 400 });
	}
};
