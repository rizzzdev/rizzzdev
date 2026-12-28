import type { MediaAssetRecord } from '$lib/modules/media';

export interface UploadedMediaResponse {
	success: boolean;
	deduplicated?: boolean;
	asset?: MediaAssetRecord;
	url: string;
	filename: string;
	width: number;
	height: number;
	sizeBytes: number;
	originalSizeBytes: number;
	message?: string;
}

export interface UploadBatchItemResult {
	file: File;
	status: 'success' | 'error';
	result?: UploadedMediaResponse;
	errorMessage?: string;
}

export function formatBytesReadable(sizeBytes: number): string {
	if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
		return '0 B';
	}
	if (sizeBytes < 1024) {
		return `${sizeBytes} B`;
	}
	if (sizeBytes < 1024 * 1024) {
		return `${(sizeBytes / 1024).toFixed(1)} KB`;
	}
	return `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function calculateCompressionSavingsPercent(
	originalBytes: number,
	compressedBytes: number
): number {
	if (originalBytes <= 0 || compressedBytes >= originalBytes) {
		return 0;
	}
	return Math.round(((originalBytes - compressedBytes) / originalBytes) * 100);
}

export async function uploadImageFile(
	selectedFile: File,
	options: { alt?: string } = {}
): Promise<UploadedMediaResponse> {
	const uploadFormData = new FormData();
	uploadFormData.append('file', selectedFile);
	if (options.alt) {
		uploadFormData.append('alt', options.alt);
	}

	const uploadResponse = await fetch('/api/uploads', {
		method: 'POST',
		body: uploadFormData
	});

	const parsedPayload = (await uploadResponse.json().catch(() => ({}))) as Partial<UploadedMediaResponse>;

	if (!uploadResponse.ok || !parsedPayload.url) {
		throw new Error(parsedPayload.message || 'Gagal mengunggah gambar.');
	}

	return {
		success: true,
		deduplicated: parsedPayload.deduplicated ?? false,
		asset: parsedPayload.asset,
		url: parsedPayload.url,
		filename: parsedPayload.filename ?? selectedFile.name,
		width: parsedPayload.width ?? 0,
		height: parsedPayload.height ?? 0,
		sizeBytes: parsedPayload.sizeBytes ?? selectedFile.size,
		originalSizeBytes: parsedPayload.originalSizeBytes ?? selectedFile.size
	};
}

/**
 * Unggah banyak file dengan concurrency terkendali (default 2 paralel)
 * agar konsumsi RAM sharp pada container 450MB tetap stabil.
 */
export async function uploadImageBatch(
	files: File[],
	options: {
		concurrency?: number;
		onItemSettled?: (itemResult: UploadBatchItemResult, completedCount: number, totalCount: number) => void;
	} = {}
): Promise<UploadBatchItemResult[]> {
	const queueFiles = [...files];
	const totalCount = queueFiles.length;
	const workerCount = Math.max(1, Math.min(options.concurrency ?? 2, totalCount || 1));
	const results: UploadBatchItemResult[] = new Array(totalCount);
	let nextIndex = 0;
	let completedCount = 0;

	async function runWorker(): Promise<void> {
		while (nextIndex < totalCount) {
			const currentIndex = nextIndex;
			nextIndex += 1;
			const targetFile = queueFiles[currentIndex];
			let settledItem: UploadBatchItemResult;
			try {
				const uploadResult = await uploadImageFile(targetFile);
				settledItem = {
					file: targetFile,
					status: 'success',
					result: uploadResult
				};
			} catch (errorInstance: unknown) {
				settledItem = {
					file: targetFile,
					status: 'error',
					errorMessage:
						errorInstance instanceof Error ? errorInstance.message : 'Gagal mengunggah gambar.'
				};
			}
			results[currentIndex] = settledItem;
			completedCount += 1;
			options.onItemSettled?.(settledItem, completedCount, totalCount);
		}
	}

	await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
	return results;
}
