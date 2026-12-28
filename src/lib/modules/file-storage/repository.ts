import type { FileStoragePort, StoredFileEntry } from './port';

export class FileStorageRepository {
	constructor(private readonly fileStorageAdapter: FileStoragePort) {}

	saveFile(filename: string, buffer: Uint8Array): Promise<string> {
		return this.fileStorageAdapter.saveFile(filename, buffer);
	}

	deleteFile(fileUrl: string): Promise<void> {
		return this.fileStorageAdapter.deleteFile(fileUrl);
	}

	listStoredFiles(): Promise<StoredFileEntry[]> {
		if (this.fileStorageAdapter.listStoredFiles) {
			return this.fileStorageAdapter.listStoredFiles();
		}
		return Promise.resolve([]);
	}
}
