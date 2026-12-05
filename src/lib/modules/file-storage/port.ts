export interface FileStoragePort {
	saveFile(filename: string, buffer: Uint8Array): Promise<string>;
	deleteFile(fileUrl: string): Promise<void>;
}
