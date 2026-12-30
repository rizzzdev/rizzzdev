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

export const galleryRefItemSchema = z.object({
	fileRef: z.string().trim().min(1, 'Nama file referensi wajib diisi'),
	alt: z.string().trim().default(''),
	caption: z.string().trim().default(''),
	tag: z.string().trim().optional()
});

export const projectLocaleContentSchema = z.object({
	title: z.string().trim().min(1, 'Judul proyek wajib diisi'),
	summary: z.string().trim().default(''),
	problem: z.string().trim().default(''),
	solution: z.array(z.string().trim().min(1)).default([]),
	features: z
		.array(
			z.object({
				value: z.string().trim().default(''),
				label: z.string().trim().min(1, 'Label sorotan utama wajib diisi')
			})
		)
		.default([]),
	kpis: z
		.array(
			z.object({
				value: z.string().trim().default(''),
				label: z.string().trim().min(1, 'Label KPI wajib diisi')
			})
		)
		.default([]),
	galleryRefs: z.array(galleryRefItemSchema).default([]),
	gallery: z.array(galleryMediaItemSchema).optional()
});

export const suggestedTechStackSchema = z.object({
	slug: z
		.string()
		.trim()
		.min(1)
		.regex(/^[a-z0-9-]+$/, 'Slug tech stack hanya boleh huruf kecil, angka, dan strip'),
	name: z.string().trim().min(1),
	role: z.string().trim().default('')
});

export const importProjectDocumentSchema = z.object({
	$schema: z.string().optional(),
	slug: z
		.string()
		.trim()
		.min(1, 'Slug wajib diisi')
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan strip'),
	category: z.string().trim().default(''),
	year: z.string().trim().default(`${new Date().getFullYear()}`),
	sortOrder: z.coerce.number().int().default(0),
	selected: z.coerce.boolean().default(false),
	stack: z.array(z.string().trim().min(1)).default([]),
	suggestedStacks: z.array(suggestedTechStackSchema).default([]),
	demoUrl: z.string().trim().default(''),
	githubUrl: z.string().trim().default(''),
	related: z.array(z.string().trim().min(1)).default([]),
	thumbnailRef: z.string().trim().default(''),
	thumbnailUrl: z.string().trim().default(''),
	gallery: z.array(galleryMediaItemSchema).default([]),
	en: projectLocaleContentSchema,
	id: projectLocaleContentSchema
});

export type ImportProjectDocument = z.infer<typeof importProjectDocumentSchema>;
