import { z } from 'zod';
import type { Prisma } from '$lib/db';
import type { GalleryMediaItem } from '$lib/data';

export const galleryMediaItemSchema = z.object({
	url: z.string().trim().min(1, 'URL gambar wajib diisi'),
	alt: z.string().trim().default(''),
	caption: z.string().trim().default(''),
	tag: z.string().trim().optional()
});

export function toGalleryMediaArray(jsonValue: unknown): GalleryMediaItem[] {
	if (!Array.isArray(jsonValue)) {
		return [];
	}

	return jsonValue
		.map((entryItem): GalleryMediaItem | null => {
			if (typeof entryItem !== 'object' || entryItem === null) {
				return null;
			}
			const record = entryItem as Record<string, unknown>;
			const url = typeof record.url === 'string' ? record.url.trim() : '';
			if (!url) {
				return null;
			}
			const alt = typeof record.alt === 'string' ? record.alt.trim() : '';
			const caption = typeof record.caption === 'string' ? record.caption.trim() : '';
			const tag = typeof record.tag === 'string' ? record.tag.trim() : '';
			return tag ? { url, alt, caption, tag } : { url, alt, caption };
		})
		.filter((item): item is GalleryMediaItem => item !== null);
}

export function toInputJsonGallery(items?: GalleryMediaItem[]): Prisma.InputJsonValue {
	if (!items) {
		return [];
	}
	return items
		.filter((galleryItem) => galleryItem.url.trim().length > 0)
		.map((galleryItem) => {
			const cleanTag = galleryItem.tag?.trim();
			return cleanTag
				? {
						url: galleryItem.url.trim(),
						alt: galleryItem.alt.trim(),
						caption: galleryItem.caption.trim(),
						tag: cleanTag
					}
				: {
						url: galleryItem.url.trim(),
						alt: galleryItem.alt.trim(),
						caption: galleryItem.caption.trim()
					};
		});
}

export function parseGalleryFromFormData(
	formData: FormData,
	fieldName = 'gallery_json'
): GalleryMediaItem[] {
	const rawJson = formData.get(fieldName)?.toString();
	if (!rawJson) {
		return [];
	}
	try {
		const parsedValue = JSON.parse(rawJson);
		return toGalleryMediaArray(parsedValue);
	} catch {
		return [];
	}
}
