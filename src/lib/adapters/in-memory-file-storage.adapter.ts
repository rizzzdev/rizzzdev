import type { FileStoragePort } from '$lib/modules/file-storage';

export class InMemoryFileStorageAdapter implements FileStoragePort {
	private readonly filesMap: Map<string, Uint8Array> = new Map();

	async saveFile(filename: string, buffer: Uint8Array): Promise<string> {
		this.filesMap.set(filename, buffer);
		return `/uploads/${filename}`;
	}

	async deleteFile(fileUrl: string): Promise<void> {
		const filename = fileUrl.replace('/uploads/', '');
		this.filesMap.delete(filename);
	}
}
