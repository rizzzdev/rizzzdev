import type { FileStorageRepository } from './repository';

export class FileStorageService {
	private readonly maximumSizeBytes = 5 * 1024 * 1024; // 5MB
	private readonly allowedMimeTypes = [
		'image/png',
		'image/jpeg',
		'image/jpg',
		'image/webp',
		'image/avif',
		'image/gif'
	];

	constructor(private readonly fileStorageRepository: FileStorageRepository) {}

	async uploadThumbnail(filename: string, mimeType: string, buffer: Uint8Array): Promise<string> {
		if (buffer.byteLength > this.maximumSizeBytes) {
			throw new Error('Ukuran file melebihi batas maksimal 5MB.');
		}

		if (!this.allowedMimeTypes.includes(mimeType.toLowerCase())) {
			throw new Error('Format file tidak didukung. Gunakan PNG, JPEG, WEBP, AVIF, atau GIF.');
		}

		const randomPrefix = Math.random().toString(36).substring(2, 10);
		const sanitizedFilename = `${randomPrefix}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

		return this.fileStorageRepository.saveFile(sanitizedFilename, buffer);
	}

	async removeThumbnail(fileUrl: string): Promise<void> {
		return this.fileStorageRepository.deleteFile(fileUrl);
	}
}
