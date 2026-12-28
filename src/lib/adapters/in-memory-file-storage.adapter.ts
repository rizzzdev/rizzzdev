import type { FileStoragePort, StoredFileEntry } from '$lib/modules/file-storage';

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

	getStoredBuffer(fileUrl: string): Uint8Array | undefined {
		const filename = fileUrl.replace('/uploads/', '');
		return this.filesMap.get(filename);
	}

	async listStoredFiles(): Promise<StoredFileEntry[]> {
		return Array.from(this.filesMap.entries()).map(([filename, buffer]) => ({
			filename,
			url: `/uploads/${filename}`,
			buffer
		}));
	}
}
