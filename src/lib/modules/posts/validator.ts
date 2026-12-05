import { z } from 'zod';

export const createPostSchema = z.object({
	lang: z.enum(['EN', 'ID']).default('EN'),
	slug: z
		.string()
		.min(1, 'Slug wajib diisi')
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan strip'),
	title: z.string().min(1, 'Judul artikel wajib diisi'),
	category: z.string().default(''),
	date: z.string().default(''),
	excerpt: z.string().default(''),
	thumbnailUrl: z.string().default(''),
	sortOrder: z.coerce.number().int().default(0),
	body: z.array(z.string()).default([])
});

export const updatePostSchema = createPostSchema.partial();
