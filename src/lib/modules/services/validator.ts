import { z } from 'zod';
import { galleryMediaItemSchema } from '$lib/modules/shared/gallery';

export const createServiceSchema = z.object({
	lang: z.enum(['EN', 'ID']).default('EN'),
	slug: z
		.string()
		.min(1, 'Slug wajib diisi')
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan strip'),
	title: z.string().min(1, 'Judul layanan wajib diisi'),
	sortOrder: z.coerce.number().int().default(0),
	num: z.string().default(''),
	tagline: z.string().default(''),
	blurb: z.string().default(''),
	thumbnailUrl: z.string().default(''),
	gallery: z.array(galleryMediaItemSchema).default([]),
	stack: z.array(z.string()).default([]),
	deliverables: z.array(z.string()).default([]),
	features: z
		.array(
			z.object({
				value: z.string().default(''),
				label: z.string()
			})
		)
		.default([])
});

export const updateServiceSchema = createServiceSchema.partial();
