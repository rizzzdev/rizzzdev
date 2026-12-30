/**
 * Pecah teks multi-paragraf (dipisahkan baris baru) menjadi array paragraf
 * bersih tanpa baris kosong.
 */
export function splitParagraphs(text: string): string[] {
	return text
		.split(/\n+/)
		.map((paragraph) => paragraph.trim())
		.filter((paragraph) => paragraph.length > 0);
}

/**
 * Ringkasan satu baris untuk meta SEO dan pratinjau ringkas — mengambil
 * paragraf pembuka dan memotong aman pada batas kata bila melebihi `maxLength`.
 */
export function toSummaryExcerpt(summary: string, maxLength = 160): string {
	const firstParagraph = splitParagraphs(summary)[0] ?? '';
	const normalized = firstParagraph.replace(/\s+/g, ' ').trim();
	if (!normalized || maxLength <= 0 || normalized.length <= maxLength) {
		return normalized;
	}
	const sliced = normalized.slice(0, maxLength - 1);
	const lastSpaceIndex = sliced.lastIndexOf(' ');
	const cleanCut =
		lastSpaceIndex > Math.floor(maxLength * 0.5) ? sliced.slice(0, lastSpaceIndex) : sliced;
	return `${cleanCut.trimEnd()}…`;
}
