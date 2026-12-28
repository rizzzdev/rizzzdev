import { z } from 'zod';
import { galleryMediaItemSchema } from '$lib/modules/shared/gallery';

export const createProjectSchema = z.object({
	lang: z.enum(['EN', 'ID']).default('EN'),
	slug: z
		.string()
		.min(1, 'Slug wajib diisi')
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan strip'),
	title: z.string().min(1, 'Judul proyek wajib diisi'),
	category: z.string().default(''),
	year: z.string().default(''),
	summary: z.string().default(''),
	problem: z.string().default(''),
	demoUrl: z.string().default(''),
	githubUrl: z.string().default(''),
	thumbnailUrl: z.string().default(''),
	gallery: z.array(galleryMediaItemSchema).default([]),
	selected: z.coerce.boolean().default(false),
	sortOrder: z.coerce.number().int().default(0),
	stack: z.array(z.string()).default([]),
	solution: z.array(z.string()).default([]),
	features: z
		.array(
			z.object({
				value: z.string().default(''),
				label: z.string()
			})
		)
		.default([]),
	kpis: z
		.array(
			z.object({
				value: z.string().default(''),
				label: z.string()
			})
		)
		.default([])
});

export const updateProjectSchema = createProjectSchema.partial();
