import { basename, extname } from 'node:path';
import type { FileStorageRepository } from './repository';
import {
	detectImageFormatFromBytes,
	validateImageUploadBuffer,
	type DetectedImageFormat
} from './validator';
import {
	computeSha256Hex,
	convertImageBufferToWebp,
	inspectImageDimensions
} from './image-processor';

export interface UploadedImageResult {
	url: string;
	filename: string;
	mimeType: 'image/webp';
	width: number;
	height: number;
	sizeBytes: number;
	originalSizeBytes: number;
	sha256Hash: string;
	detectedInputFormat: DetectedImageFormat;
}

export interface PreparedWebpImage {
	webpFilename: string;
	buffer: Uint8Array;
	mimeType: 'image/webp';
	width: number;
	height: number;
	sizeBytes: number;
	originalSizeBytes: number;
	sha256Hash: string;
	detectedInputFormat: DetectedImageFormat;
}

export interface StoredImageSummary {
	filename: string;
	url: string;
	mimeType: string;
	sizeBytes: number;
	width: number;
	height: number;
	sha256Hash: string;
}

const FORMAT_MIME_MAP: Record<DetectedImageFormat, string> = {
	png: 'image/png',
	jpeg: 'image/jpeg',
	webp: 'image/webp',
	avif: 'image/avif',
	gif: 'image/gif'
};

export class FileStorageService {
	constructor(private readonly fileStorageRepository: FileStorageRepository) {}

	async prepareWebpUpload(
		originalFilename: string,
		claimedMimeType: string,
		buffer: Uint8Array
	): Promise<PreparedWebpImage> {
		const originalSizeBytes = buffer.byteLength;
		const detectedInputFormat = validateImageUploadBuffer(buffer, claimedMimeType);
		const processedImage = await convertImageBufferToWebp(buffer, detectedInputFormat);

		const originalExtension = extname(originalFilename);
		const baseFilename = basename(originalFilename, originalExtension)
			.replace(/[^a-zA-Z0-9_-]/g, '_')
			.replace(/_+/g, '_')
			.replace(/^_|_$/g, '')
			.substring(0, 48);

		const safeStem = baseFilename || 'image';
		return {
			webpFilename: `${safeStem}.webp`,
			buffer: processedImage.buffer,
			mimeType: processedImage.mimeType,
			width: processedImage.width,
			height: processedImage.height,
			sizeBytes: processedImage.sizeBytes,
			originalSizeBytes,
			sha256Hash: processedImage.sha256Hash,
			detectedInputFormat
		};
	}

	async savePreparedWebp(prepared: PreparedWebpImage): Promise<UploadedImageResult> {
		const storedUrl = await this.fileStorageRepository.saveFile(
			prepared.webpFilename,
			prepared.buffer
		);
		const storedFilename = storedUrl.split('/').pop() ?? prepared.webpFilename;

		return {
			url: storedUrl,
			filename: storedFilename,
			mimeType: prepared.mimeType,
			width: prepared.width,
			height: prepared.height,
			sizeBytes: prepared.sizeBytes,
			originalSizeBytes: prepared.originalSizeBytes,
			sha256Hash: prepared.sha256Hash,
			detectedInputFormat: prepared.detectedInputFormat
		};
	}

	async uploadImage(
		originalFilename: string,
		claimedMimeType: string,
		buffer: Uint8Array
	): Promise<UploadedImageResult> {
		const prepared = await this.prepareWebpUpload(originalFilename, claimedMimeType, buffer);
		return this.savePreparedWebp(prepared);
	}

	async uploadThumbnail(
		filename: string,
		mimeType: string,
		buffer: Uint8Array
	): Promise<string> {
		const uploadedResult = await this.uploadImage(filename, mimeType, buffer);
		return uploadedResult.url;
	}

	async inspectStoredImages(): Promise<StoredImageSummary[]> {
		const storedFiles = await this.fileStorageRepository.listStoredFiles();
		const summaries: StoredImageSummary[] = [];

		for (const fileEntry of storedFiles) {
			const detectedFormat = detectImageFormatFromBytes(fileEntry.buffer);
			if (!detectedFormat) {
				continue;
			}
			try {
				const dimensions = await inspectImageDimensions(fileEntry.buffer);
				summaries.push({
					filename: fileEntry.filename,
					url: fileEntry.url,
					mimeType: FORMAT_MIME_MAP[detectedFormat],
					sizeBytes: fileEntry.buffer.byteLength,
					width: dimensions.width,
					height: dimensions.height,
					sha256Hash: computeSha256Hex(fileEntry.buffer)
				});
			} catch {
				// Skip corrupted/unreadable files
			}
		}

		return summaries;
	}

	async removeThumbnail(fileUrl: string): Promise<void> {
		return this.fileStorageRepository.deleteFile(fileUrl);
	}
}
