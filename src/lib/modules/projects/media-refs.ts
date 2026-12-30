import type { GalleryMediaItem } from '$lib/data';
import type { ImportProjectDocument } from './validator';

export interface GalleryRefInput {
	fileRef: string;
	alt?: string;
	caption?: string;
	tag?: string;
}

/** Ambil nama file saja dari path relatif/lokal (mis. "project-documentation/01.png" -> "01.png"). */
export function normalizeMediaFilename(fileRef: string): string {
	const cleaned = fileRef.trim().replace(/\\/g, '/');
	const segments = cleaned.split('/').filter(Boolean);
	return segments[segments.length - 1] ?? '';
}

/** Kumpulkan seluruh nama file gambar unik yang direferensikan oleh `thumbnailRef` dan `galleryRefs`. */
export function collectReferencedMediaFiles(document: ImportProjectDocument): string[] {
	const uniqueNames = new Set<string>();

	if (document.thumbnailRef) {
		const name = normalizeMediaFilename(document.thumbnailRef);
		if (name) uniqueNames.add(name);
	}

	for (const locale of [document.en, document.id]) {
		for (const refItem of locale.galleryRefs ?? []) {
			const name = normalizeMediaFilename(refItem.fileRef);
			if (name) uniqueNames.add(name);
		}
	}

	return Array.from(uniqueNames);
}

function resolveLocaleGalleryItems(
	galleryRefs: GalleryRefInput[] | undefined,
	uploadedUrlByFilename: Record<string, string>
): GalleryMediaItem[] {
	if (!Array.isArray(galleryRefs) || galleryRefs.length === 0) {
		return [];
	}

	const resolved: GalleryMediaItem[] = [];
	for (const refItem of galleryRefs) {
		const filename = normalizeMediaFilename(refItem.fileRef);
		const uploadedUrl = uploadedUrlByFilename[filename];
		if (!uploadedUrl) continue;

		const cleanTag = refItem.tag?.trim();
		resolved.push(
			cleanTag
				? {
						url: uploadedUrl,
						alt: refItem.alt?.trim() ?? '',
						caption: refItem.caption?.trim() ?? '',
						tag: cleanTag
					}
				: {
						url: uploadedUrl,
						alt: refItem.alt?.trim() ?? '',
						caption: refItem.caption?.trim() ?? ''
					}
		);
	}
	return resolved;
}

/**
 * Suntikkan URL `/uploads/...webp` hasil unggah ke `thumbnailUrl`, `en.gallery`,
 * dan `id.gallery` berdasarkan pemetaan nama file `fileRef` -> URL produksi.
 */
export function buildResolvedImportPayload(
	rawJsonText: string,
	uploadedUrlByFilename: Record<string, string>
): string {
	const parsed = JSON.parse(rawJsonText) as Record<string, unknown>;

	if (typeof parsed.thumbnailRef === 'string' && !parsed.thumbnailUrl) {
		const thumbFilename = normalizeMediaFilename(parsed.thumbnailRef);
		const thumbUrl = uploadedUrlByFilename[thumbFilename];
		if (thumbUrl) {
			parsed.thumbnailUrl = thumbUrl;
		}
	}

	for (const localeKey of ['en', 'id'] as const) {
		const localeBlock = parsed[localeKey];
		if (typeof localeBlock === 'object' && localeBlock !== null) {
			const record = localeBlock as Record<string, unknown>;
			const resolvedGallery = resolveLocaleGalleryItems(
				record.galleryRefs as GalleryRefInput[] | undefined,
				uploadedUrlByFilename
			);
			if (resolvedGallery.length > 0) {
				record.gallery = resolvedGallery;
			}
		}
	}

	return JSON.stringify(parsed);
}
