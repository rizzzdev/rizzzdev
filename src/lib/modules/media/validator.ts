import { z } from 'zod';

export const mediaUsageFilterSchema = z.enum(['ALL', 'PROJECT', 'SERVICE', 'BLOG', 'UNUSED']);

export const updateMediaMetadataSchema = z.object({
	defaultAlt: z.string().trim().max(300, 'Alt text maksimal 300 karakter').optional()
});

export function deriveReadableAltFromFilename(rawFilename: string): string {
	const withoutExtension = rawFilename.replace(/\.[^.]+$/, '');
	const withoutUploadPrefix = withoutExtension.replace(/^\d+-[a-f0-9]{8}-/i, '');
	const cleanedWords = withoutUploadPrefix
		.replace(/[-_]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	if (!cleanedWords) {
		return 'Uploaded image';
	}
	return cleanedWords.charAt(0).toUpperCase() + cleanedWords.slice(1);
}
