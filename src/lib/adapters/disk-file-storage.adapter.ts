import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, basename, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { FileStoragePort, StoredFileEntry } from '$lib/modules/file-storage';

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
		if (!destinationPath.startsWith(this.uploadDirectory)) {
			throw new Error('Path file tidak valid.');
		}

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

	async listStoredFiles(): Promise<StoredFileEntry[]> {
		if (!existsSync(this.uploadDirectory)) {
			return [];
		}

		const directoryEntries = await readdir(this.uploadDirectory, { withFileTypes: true });
		const storedEntries: StoredFileEntry[] = [];

		for (const entry of directoryEntries) {
			if (!entry.isFile()) {
				continue;
			}
			const safeFilename = basename(entry.name);
			const fullPath = resolve(this.uploadDirectory, safeFilename);
			if (!fullPath.startsWith(this.uploadDirectory)) {
				continue;
			}
			try {
				const fileBytes = await readFile(fullPath);
				storedEntries.push({
					filename: safeFilename,
					url: `/uploads/${safeFilename}`,
					buffer: new Uint8Array(fileBytes)
				});
			} catch {
				// Ignore unreadable files
			}
		}

		return storedEntries;
	}
}
