export type DetectedImageFormat = 'png' | 'jpeg' | 'webp' | 'avif' | 'gif';

export const MAXIMUM_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function hasPrefixBytes(fileBuffer: Uint8Array, expectedBytes: number[], offset = 0): boolean {
	if (fileBuffer.byteLength < offset + expectedBytes.length) {
		return false;
	}
	for (let byteIndex = 0; byteIndex < expectedBytes.length; byteIndex++) {
		if (fileBuffer[offset + byteIndex] !== expectedBytes[byteIndex]) {
			return false;
		}
	}
	return true;
}

function readAsciiSlice(fileBuffer: Uint8Array, startOffset: number, endOffset: number): string {
	if (fileBuffer.byteLength < endOffset) {
		return '';
	}
	let decodedText = '';
	for (let byteIndex = startOffset; byteIndex < endOffset; byteIndex++) {
		decodedText += String.fromCharCode(fileBuffer[byteIndex]);
	}
	return decodedText;
}

export function isSvgPayload(fileBuffer: Uint8Array): boolean {
	const previewLength = Math.min(fileBuffer.byteLength, 512);
	let decodedSnippet = '';
	for (let byteIndex = 0; byteIndex < previewLength; byteIndex++) {
		decodedSnippet += String.fromCharCode(fileBuffer[byteIndex]);
	}
	const normalizedSnippet = decodedSnippet.replace(/^\uFEFF/, '').trimStart().toLowerCase();
	return (
		normalizedSnippet.startsWith('<svg') ||
		(normalizedSnippet.startsWith('<?xml') && normalizedSnippet.includes('<svg'))
	);
}

export function detectImageFormatFromBytes(fileBuffer: Uint8Array): DetectedImageFormat | null {
	if (fileBuffer.byteLength < 12) {
		return null;
	}

	if (hasPrefixBytes(fileBuffer, PNG_SIGNATURE)) {
		return 'png';
	}

	if (fileBuffer[0] === 0xff && fileBuffer[1] === 0xd8 && fileBuffer[2] === 0xff) {
		return 'jpeg';
	}

	const gifHeader = readAsciiSlice(fileBuffer, 0, 6);
	if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
		return 'gif';
	}

	const riffHeader = readAsciiSlice(fileBuffer, 0, 4);
	const webpMarker = readAsciiSlice(fileBuffer, 8, 12);
	if (riffHeader === 'RIFF' && webpMarker === 'WEBP') {
		return 'webp';
	}

	const ftypMarker = readAsciiSlice(fileBuffer, 4, 8);
	if (ftypMarker === 'ftyp') {
		const boxScanEnd = Math.min(fileBuffer.byteLength, 48);
		const ftypBoxBrands = readAsciiSlice(fileBuffer, 8, boxScanEnd);
		if (
			ftypBoxBrands.startsWith('avif') ||
			ftypBoxBrands.startsWith('avis') ||
			ftypBoxBrands.includes('avif')
		) {
			return 'avif';
		}
	}

	return null;
}

export function validateImageUploadBuffer(
	fileBuffer: Uint8Array,
	claimedMimeType?: string
): DetectedImageFormat {
	if (fileBuffer.byteLength === 0) {
		throw new Error('File gambar kosong dan tidak dapat diproses.');
	}

	if (fileBuffer.byteLength > MAXIMUM_IMAGE_UPLOAD_BYTES) {
		throw new Error('Ukuran file melebihi batas maksimal 5MB.');
	}

	if (claimedMimeType?.toLowerCase() === 'image/svg+xml' || isSvgPayload(fileBuffer)) {
		throw new Error('Format SVG tidak diizinkan demi keamanan (XSS). Gunakan PNG, JPEG, WEBP, AVIF, atau GIF.');
	}

	const detectedFormat = detectImageFormatFromBytes(fileBuffer);
	if (!detectedFormat) {
		throw new Error(
			'Signature file tidak valid atau format tidak didukung. Gunakan PNG, JPEG, WEBP, AVIF, atau GIF.'
		);
	}

	return detectedFormat;
}
