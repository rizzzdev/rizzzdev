import type { GalleryMediaItem } from '$lib/data';

export function clampSlideIndex(targetIndex: number, totalSlides: number): number {
	if (totalSlides <= 0) {
		return 0;
	}
	return Math.max(0, Math.min(targetIndex, totalSlides - 1));
}

export function stepSlideIndex(currentIndex: number, delta: number, totalSlides: number): number {
	if (totalSlides <= 0) {
		return 0;
	}
	return (((currentIndex + delta) % totalSlides) + totalSlides) % totalSlides;
}

export function formatSlideCounter(currentIndex: number, totalSlides: number): string {
	if (totalSlides <= 0) {
		return '00 / 00';
	}
	const safeIndex = clampSlideIndex(currentIndex, totalSlides);
	const currentLabel = String(safeIndex + 1).padStart(2, '0');
	const totalLabel = String(totalSlides).padStart(2, '0');
	return `${currentLabel} / ${totalLabel}`;
}

export function resolveDetailOgImage(
	domain: string,
	thumbnail?: string,
	gallery?: GalleryMediaItem[]
): string {
	const cleanDomain = domain.replace(/\/+$/, '');
	const primaryPath = thumbnail?.trim() || gallery?.[0]?.url?.trim() || '';
	if (!primaryPath) {
		return `${cleanDomain}/og-image.jpg`;
	}
	if (primaryPath.startsWith('http://') || primaryPath.startsWith('https://')) {
		return primaryPath;
	}
	const normalizedPath = primaryPath.startsWith('/') ? primaryPath : `/${primaryPath}`;
	return `${cleanDomain}${normalizedPath}`;
}
