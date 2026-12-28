import { z } from 'zod';
import { splitMarkdownBlocks } from '$lib/features/blog/markdown';
import type { PostFaqItem } from './types';

export const postFaqItemSchema = z.object({
	q: z.string().trim().min(1, 'Pertanyaan FAQ wajib diisi'),
	a: z.string().trim().min(1, 'Jawaban FAQ wajib diisi')
});

export const createPostSchema = z.object({
	lang: z.enum(['EN', 'ID']).default('EN'),
	slug: z
		.string()
		.trim()
		.min(1, 'Slug wajib diisi')
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan strip'),
	title: z.string().trim().min(1, 'Judul artikel wajib diisi'),
	category: z.string().trim().default(''),
	date: z.string().trim().default(''),
	excerpt: z.string().trim().default(''),
	thumbnailUrl: z.string().trim().default(''),
	sortOrder: z.coerce.number().int().default(0),
	status: z.enum(['DRAFT', 'PUBLISHED']).default('PUBLISHED'),
	body: z.array(z.string()).default([]),
	faq: z.array(postFaqItemSchema).default([]),
	related: z.array(z.string().trim()).default([])
});

export const updatePostSchema = createPostSchema.partial();

/** Parse JSON payload dari ValueLabelListInput (`faq_json`) ke daftar PostFaqItem valid. */
export function parsePostFaqJson(rawFaqJson: FormDataEntryValue | null): PostFaqItem[] {
	if (!rawFaqJson) {
		return [];
	}
	const serialized = rawFaqJson.toString().trim();
	if (!serialized) {
		return [];
	}
	try {
		const parsedUnknown: unknown = JSON.parse(serialized);
		if (!Array.isArray(parsedUnknown)) {
			return [];
		}
		return parsedUnknown
			.filter(
				(entry): entry is { value?: unknown; label?: unknown; q?: unknown; a?: unknown } =>
					typeof entry === 'object' && entry !== null
			)
			.map((entry) => ({
				q: String(entry.q ?? entry.value ?? '').trim(),
				a: String(entry.a ?? entry.label ?? '').trim()
			}))
			.filter((faqItem) => faqItem.q.length > 0 && faqItem.a.length > 0);
	} catch {
		return [];
	}
}

/** Parse teks body artikel per paragraf/blok (fenced code block tetap utuh). */
export function parsePostBodyParagraphs(rawBodyText: string): string[] {
	return splitMarkdownBlocks(rawBodyText);
}

/** Ekstrak dan normalkan payload FormData dari modal Create/Edit post admin. */
export function extractPostFormInput(formData: FormData) {
	const rawBodyText = formData.get('body')?.toString() ?? '';
	const relatedSlugs = formData
		.getAll('related')
		.map((entry) => entry.toString().trim())
		.filter((slugValue, index, list) => slugValue.length > 0 && list.indexOf(slugValue) === index);

	return {
		lang: formData.get('lang')?.toString() ?? 'EN',
		slug: formData.get('slug')?.toString() ?? '',
		title: formData.get('title')?.toString() ?? '',
		category: formData.get('category')?.toString() ?? '',
		date: formData.get('date')?.toString() ?? new Date().toISOString().split('T')[0],
		excerpt: formData.get('excerpt')?.toString() ?? '',
		thumbnailUrl: formData.get('thumbnailUrl')?.toString() ?? '',
		sortOrder: formData.get('sortOrder')?.toString() ?? '0',
		status: formData.get('status')?.toString() === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
		body: parsePostBodyParagraphs(rawBodyText),
		faq: parsePostFaqJson(formData.get('faq_json')),
		related: relatedSlugs
	};
}
