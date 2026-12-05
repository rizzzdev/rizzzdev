import type { FileStoragePort } from './port';

export class FileStorageRepository {
	constructor(private readonly fileStorageAdapter: FileStoragePort) {}

	saveFile(filename: string, buffer: Uint8Array): Promise<string> {
		return this.fileStorageAdapter.saveFile(filename, buffer);
	}

	deleteFile(fileUrl: string): Promise<void> {
		return this.fileStorageAdapter.deleteFile(fileUrl);
	}
}
