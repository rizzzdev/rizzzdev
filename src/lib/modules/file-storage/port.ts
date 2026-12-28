export interface StoredFileEntry {
	filename: string;
	url: string;
	buffer: Uint8Array;
}

export interface FileStoragePort {
	saveFile(filename: string, buffer: Uint8Array): Promise<string>;
	deleteFile(fileUrl: string): Promise<void>;
	listStoredFiles?(): Promise<StoredFileEntry[]>;
}
