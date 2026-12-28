export type InlineToken =
	| { kind: 'text'; value: string }
	| { kind: 'strong'; value: string }
	| { kind: 'emphasis'; value: string }
	| { kind: 'code'; value: string }
	| { kind: 'link'; label: string; href: string };

export type BlogBlock =
	| { type: 'heading'; level: 2 | 3; text: string; id: string }
	| { type: 'paragraph'; tokens: InlineToken[] }
	| { type: 'list'; ordered: boolean; items: InlineToken[][] }
	| { type: 'blockquote'; tokens: InlineToken[] }
	| { type: 'code'; language: string; code: string }
	| { type: 'image'; src: string; alt: string; caption: string };

export interface BlogOutlineItem {
	label: string;
	id: string;
}

/** Konversi judul artikel menjadi slug URL ramah SEO (`a-z0-9-`). */
export function slugifyPostTitle(rawTitle: string): string {
	return rawTitle
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');
}

/** Konversi teks heading menjadi anchor ID untuk Daftar Isi. */
export function slugifyHeading(headingText: string): string {
	return headingText
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-');
}

/** Validasi URL tautan agar aman dari skema berbahaya seperti `javascript:`. */
export function isSafeMarkdownImageSrc(rawSrc: string): boolean {
	const trimmedSrc = rawSrc.trim();
	if (!trimmedSrc || trimmedSrc.startsWith('#')) {
		return false;
	}
	if (trimmedSrc.startsWith('/')) {
		return true;
	}
	try {
		const parsedUrl = new URL(trimmedSrc);
		return parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';
	} catch {
		return false;
	}
}

export function buildMarkdownImageSnippet(
	imageUrl: string,
	altText: string,
	captionText?: string
): string {
	const cleanAlt = altText.replace(/[\r\n[\]]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Article image';
	const cleanUrl = imageUrl.trim();
	const cleanCaption = captionText?.replace(/[\r\n"]+/g, ' ').replace(/\s+/g, ' ').trim() ?? '';
	if (cleanCaption) {
		return `![${cleanAlt}](${cleanUrl} "${cleanCaption}")`;
	}
	return `![${cleanAlt}](${cleanUrl})`;
}

/** Validasi URL tautan agar aman dari skema berbahaya seperti `javascript:`. */
export function isSafeMarkdownHref(rawHref: string): boolean {
	const trimmedHref = rawHref.trim();
	if (!trimmedHref) {
		return false;
	}
	if (trimmedHref.startsWith('/') || trimmedHref.startsWith('#')) {
		return true;
	}
	try {
		const parsedUrl = new URL(trimmedHref);
		return parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';
	} catch {
		return false;
	}
}

/**
 * Pecah teks artikel mentah menjadi array blok/paragraf dengan mempertahankan
 * fenced code block (` ``` ... ``` `) yang memiliki baris kosong di dalamnya.
 */
export function splitMarkdownBlocks(rawBodyText: string): string[] {
	const normalizedLines = rawBodyText.replace(/\r\n/g, '\n').split('\n');
	const collectedBlocks: string[] = [];
	let currentBuffer: string[] = [];
	let insideCodeFence = false;

	for (const lineText of normalizedLines) {
		const trimmedLine = lineText.trim();
		if (trimmedLine.startsWith('```')) {
			if (insideCodeFence) {
				currentBuffer.push(lineText);
				collectedBlocks.push(currentBuffer.join('\n').trim());
				currentBuffer = [];
				insideCodeFence = false;
			} else {
				if (currentBuffer.length > 0) {
					const flushedBlock = currentBuffer.join('\n').trim();
					if (flushedBlock) {
						collectedBlocks.push(flushedBlock);
					}
					currentBuffer = [];
				}
				insideCodeFence = true;
				currentBuffer.push(lineText);
			}
			continue;
		}

		if (insideCodeFence) {
			currentBuffer.push(lineText);
			continue;
		}

		if (trimmedLine === '') {
			if (currentBuffer.length > 0) {
				const flushedBlock = currentBuffer.join('\n').trim();
				if (flushedBlock) {
					collectedBlocks.push(flushedBlock);
				}
				currentBuffer = [];
			}
		} else {
			currentBuffer.push(lineText);
		}
	}

	if (currentBuffer.length > 0) {
		const remainingBlock = currentBuffer.join('\n').trim();
		if (remainingBlock) {
			collectedBlocks.push(remainingBlock);
		}
	}

	return collectedBlocks;
}

const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*]+\*)/g;

/** Tokenisasi format inline: **bold**, *italic*, `code`, dan [label](url). */
export function parseInlineTokens(rawText: string): InlineToken[] {
	const tokens: InlineToken[] = [];
	let lastIndex = 0;

	for (const matchResult of rawText.matchAll(INLINE_PATTERN)) {
		const matchIndex = matchResult.index ?? 0;
		const matchedSegment = matchResult[0];

		if (matchIndex > lastIndex) {
			tokens.push({ kind: 'text', value: rawText.slice(lastIndex, matchIndex) });
		}

		if (matchedSegment.startsWith('**') && matchedSegment.endsWith('**')) {
			tokens.push({ kind: 'strong', value: matchedSegment.slice(2, -2) });
		} else if (matchedSegment.startsWith('`') && matchedSegment.endsWith('`')) {
			tokens.push({ kind: 'code', value: matchedSegment.slice(1, -1) });
		} else if (matchedSegment.startsWith('[') && matchedSegment.endsWith(')')) {
			const linkMatch = matchedSegment.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
			if (linkMatch && isSafeMarkdownHref(linkMatch[2])) {
				tokens.push({ kind: 'link', label: linkMatch[1], href: linkMatch[2].trim() });
			} else {
				tokens.push({ kind: 'text', value: matchedSegment });
			}
		} else if (matchedSegment.startsWith('*') && matchedSegment.endsWith('*')) {
			tokens.push({ kind: 'emphasis', value: matchedSegment.slice(1, -1) });
		} else {
			tokens.push({ kind: 'text', value: matchedSegment });
		}

		lastIndex = matchIndex + matchedSegment.length;
	}

	if (lastIndex < rawText.length) {
		tokens.push({ kind: 'text', value: rawText.slice(lastIndex) });
	}

	return tokens.length > 0 ? tokens : [{ kind: 'text', value: rawText }];
}

const ORDERED_ITEM_REGEX = /^\d+\.\s+(.*)$/;
const UNORDERED_ITEM_REGEX = /^[-*]\s+(.*)$/;
const IMAGE_BLOCK_REGEX = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;

/**
 * Parse array paragraf/blok (`Post.body`) menjadi daftar `BlogBlock` terstruktur.
 * Item list berurutan digabungkan menjadi satu blok `<ol>` / `<ul>`.
 */
export function parseBlogBlocks(rawBlocks: string[]): BlogBlock[] {
	const parsedBlocks: BlogBlock[] = [];

	for (const rawBlock of rawBlocks) {
		const trimmedBlock = rawBlock.trim();
		if (!trimmedBlock) {
			continue;
		}

		if (trimmedBlock.startsWith('```')) {
			const fenceLines = trimmedBlock.split('\n');
			const language = fenceLines[0].slice(3).trim() || 'text';
			const closingFenceIndex =
				fenceLines.length > 1 && fenceLines[fenceLines.length - 1].trim() === '```'
					? fenceLines.length - 1
					: fenceLines.length;
			const codeContent = fenceLines.slice(1, closingFenceIndex).join('\n');
			parsedBlocks.push({ type: 'code', language, code: codeContent });
			continue;
		}

		if (trimmedBlock.startsWith('### ')) {
			const headingText = trimmedBlock.slice(4).trim();
			parsedBlocks.push({
				type: 'heading',
				level: 3,
				text: headingText,
				id: slugifyHeading(headingText)
			});
			continue;
		}

		if (trimmedBlock.startsWith('## ')) {
			const headingText = trimmedBlock.slice(3).trim();
			parsedBlocks.push({
				type: 'heading',
				level: 2,
				text: headingText,
				id: slugifyHeading(headingText)
			});
			continue;
		}

		const imageMatch = trimmedBlock.match(IMAGE_BLOCK_REGEX);
		if (imageMatch && isSafeMarkdownImageSrc(imageMatch[2])) {
			parsedBlocks.push({
				type: 'image',
				alt: imageMatch[1].trim() || 'Article illustration',
				src: imageMatch[2].trim(),
				caption: imageMatch[3]?.trim() ?? ''
			});
			continue;
		}

		if (trimmedBlock.startsWith('> ')) {
			const quoteText = trimmedBlock
				.split('\n')
				.map((quoteLine) => quoteLine.replace(/^>\s?/, '').trim())
				.join(' ');
			parsedBlocks.push({ type: 'blockquote', tokens: parseInlineTokens(quoteText) });
			continue;
		}

		const blockLines = trimmedBlock
			.split('\n')
			.map((lineItem) => lineItem.trim())
			.filter(Boolean);
		const isOrderedGroup =
			blockLines.length > 0 && blockLines.every((lineItem) => ORDERED_ITEM_REGEX.test(lineItem));
		const isUnorderedGroup =
			blockLines.length > 0 && blockLines.every((lineItem) => UNORDERED_ITEM_REGEX.test(lineItem));

		if (isOrderedGroup || isUnorderedGroup) {
			const listItems = blockLines.map((lineItem) => {
				const strippedText = isOrderedGroup
					? lineItem.replace(ORDERED_ITEM_REGEX, '$1')
					: lineItem.replace(UNORDERED_ITEM_REGEX, '$1');
				return parseInlineTokens(strippedText);
			});

			const previousBlock = parsedBlocks[parsedBlocks.length - 1];
			if (
				previousBlock &&
				previousBlock.type === 'list' &&
				previousBlock.ordered === isOrderedGroup
			) {
				previousBlock.items.push(...listItems);
			} else {
				parsedBlocks.push({ type: 'list', ordered: isOrderedGroup, items: listItems });
			}
			continue;
		}

		parsedBlocks.push({ type: 'paragraph', tokens: parseInlineTokens(trimmedBlock) });
	}

	return parsedBlocks;
}

/** Ekstrak daftar isi (khusus heading H2) dari blok konten artikel. */
export function extractBlogOutline(rawBlocks: string[]): BlogOutlineItem[] {
	return parseBlogBlocks(rawBlocks)
		.filter(
			(blockItem): blockItem is Extract<BlogBlock, { type: 'heading' }> =>
				blockItem.type === 'heading' && blockItem.level === 2
		)
		.map((headingBlock) => ({ label: headingBlock.text, id: headingBlock.id }));
}

/** Hitung estimasi waktu baca (menit) dengan kecepatan ~200 kata per menit. */
export function estimateReadingMinutes(rawBlocks: string[]): number {
	const wordCount = rawBlocks.join(' ').split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.ceil(wordCount / 200));
}

export interface MarkdownImageEntry {
	url: string;
	alt: string;
	caption: string;
}

/** Ekstrak seluruh blok gambar valid dari konten Markdown artikel untuk Lightbox. */
export function extractMarkdownImages(rawBlocks: string[]): MarkdownImageEntry[] {
	return parseBlogBlocks(rawBlocks)
		.filter(
			(blockItem): blockItem is Extract<BlogBlock, { type: 'image' }> => blockItem.type === 'image'
		)
		.map((imageBlock) => ({
			url: imageBlock.src,
			alt: imageBlock.alt,
			caption: imageBlock.caption
		}));
}
