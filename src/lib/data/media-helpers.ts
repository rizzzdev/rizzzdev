import type { DetailItem } from './types';

const MARKDOWN_IMAGE_LINE_REGEX = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;

function isSafeDisplayImageUrl(rawUrl: string): boolean {
	const trimmedUrl = rawUrl.trim();
	if (!trimmedUrl || trimmedUrl.startsWith('#')) {
		return false;
	}
	if (trimmedUrl.startsWith('/')) {
		return true;
	}
	try {
		const parsedUrl = new URL(trimmedUrl);
		return parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';
	} catch {
		return false;
	}
}

export function extractFirstMarkdownImageUrl(paragraphs: string[]): string | undefined {
	for (const paragraphBlock of paragraphs) {
		const lines = paragraphBlock.split('\n');
		for (const rawLine of lines) {
			const trimmedLine = rawLine.trim();
			const matchResult = trimmedLine.match(MARKDOWN_IMAGE_LINE_REGEX);
			if (matchResult && isSafeDisplayImageUrl(matchResult[2])) {
				return matchResult[2].trim();
			}
		}
	}
	return undefined;
}

export function resolvePrimaryThumbnail(item: DetailItem): string | undefined {
	const explicitThumbnail = item.thumbnail?.trim();
	if (explicitThumbnail) {
		return explicitThumbnail;
	}

	if ('gallery' in item && Array.isArray(item.gallery) && item.gallery.length > 0) {
		const firstGalleryUrl = item.gallery[0]?.url?.trim();
		if (firstGalleryUrl) {
			return firstGalleryUrl;
		}
	}

	if ('body' in item && Array.isArray(item.body)) {
		return extractFirstMarkdownImageUrl(item.body);
	}

	return undefined;
}
