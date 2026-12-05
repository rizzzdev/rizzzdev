import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, basename, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { FileStoragePort } from '$lib/modules/file-storage';

export class DiskFileStorageAdapter implements FileStoragePort {
	private readonly uploadDirectory: string;

	constructor(customUploadDirectory?: string) {
		const configuredDirectory = customUploadDirectory ?? process.env.UPLOAD_DIR ?? 'uploads';
		this.uploadDirectory = resolve(process.cwd(), configuredDirectory);
	}

	async saveFile(originalFilename: string, fileBuffer: Uint8Array): Promise<string> {
		if (!existsSync(this.uploadDirectory)) {
			await mkdir(this.uploadDirectory, { recursive: true });
		}

		const fileExtension = extname(originalFilename).toLowerCase();
		const rawBasename = basename(originalFilename, fileExtension)
			.replace(/[^a-zA-Z0-9_-]/g, '_')
			.substring(0, 50);

		const uniqueFilename = `${Date.now()}-${randomUUID().substring(0, 8)}-${rawBasename}${fileExtension}`;
		const destinationPath = resolve(this.uploadDirectory, uniqueFilename);

		await writeFile(destinationPath, fileBuffer);

		return `/uploads/${uniqueFilename}`;
	}

	async deleteFile(fileUrl: string): Promise<void> {
		const safeFilename = basename(fileUrl);
		const targetFilePath = resolve(this.uploadDirectory, safeFilename);

		if (existsSync(targetFilePath)) {
			try {
				await unlink(targetFilePath);
			} catch (errorInstance: unknown) {
				console.error('Gagal menghapus file upload:', errorInstance);
			}
		}
	}
}
