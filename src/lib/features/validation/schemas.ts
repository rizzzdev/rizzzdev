import { z } from 'zod';

/**
 * Schema validasi input untuk operasi Create/Update (CU) di sisi frontend —
 * aturan dimirror dari schema zod backend (api-rizzzdev) agar validasi
 * konsisten: admin tidak perlu menunggu error API, input invalid tertolak
 * sebelum dikirim.
 */

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Pasangan nilai berlabel (features/outcomes/kpis) — bentuk eksplisit. */
const valueLabelPairSchema = z.object({
	value: z.string(),
	label: z.string()
});

/** Item service — mirror `serviceSchema` backend. */
const serviceSchema = z.object({
	slug: z.string().min(1, 'Slug wajib diisi.'),
	num: z.string().min(1, 'Number wajib diisi.'),
	title: z.string().min(1, 'Title wajib diisi.'),
	tagline: z.string().default(''),
	blurb: z.string().default(''),
	tags: z.array(z.string()).default([]),
	intro: z.array(z.string()).default([]),
	features: z.array(valueLabelPairSchema).default([]),
	deliverables: z.array(z.string()).default([]),
	stack: z.array(z.string()).default([]),
	outcomes: z.array(valueLabelPairSchema).default([]),
	related: z.array(z.string()).default([]),
	thumbnail: z.string().optional()
});

/** Item project — mirror `projectSchema` backend. */
const projectSchema = z.object({
	slug: z.string().min(1, 'Slug wajib diisi.'),
	category: z
		.string()
		.min(1, 'Kategori wajib diisi.')
		.regex(slugPattern, 'Kategori harus slug kebab-case.'),
	year: z.string().default(''),
	title: z.string().min(1, 'Title wajib diisi.'),
	summary: z.string().default(''),
	problem: z.string().default(''),
	solution: z.array(z.string()).default([]),
	kpis: z.array(valueLabelPairSchema).default([]),
	features: z.array(valueLabelPairSchema).default([]),
	stack: z.array(z.string()).default([]),
	links: z
		.object({
			demo: z.string().default(''),
			github: z.string().default('')
		})
		.default({ demo: '', github: '' }),
	related: z.array(z.string()).default([]),
	thumbnail: z.string().optional(),
	/** Dipilih manual di admin utk Selected Work (beranda) & halaman CV. */
	selected: z.boolean().default(false)
});

/** Item post — mirror `postSchema` backend. */
const postSchema = z.object({
	slug: z.string().min(1, 'Slug wajib diisi.'),
	category: z.string().default(''),
	date: z.string().default(''),
	title: z.string().min(1, 'Title wajib diisi.'),
	excerpt: z.string().default(''),
	body: z.array(z.string()).default([]),
	related: z.array(z.string()).default([]),
	faq: z
		.array(
			z.object({
				q: z.string(),
				a: z.string()
			})
		)
		.default([]),
	thumbnail: z.string().optional()
});

/** Payload PUT /content — ketiga koleksi wajib ada (replace penuh). */
export const contentPayloadSchema = z.object({
	services: z.array(serviceSchema),
	projects: z.array(projectSchema),
	posts: z.array(postSchema)
});

/**
 * Item master data (tech stack & kategori) — mirror schema backend.
 * `role` hanya dipakai tech stack; kategori mengirim tanpa role.
 */
export const masterItemSchema = z.object({
	slug: z.string().min(1, 'Slug wajib diisi.').regex(slugPattern, 'Slug harus kebab-case.'),
	name: z.string().min(1, 'Nama wajib diisi.'),
	role: z.string().optional()
});

/** Inquiry formulir kontak — mirror `createInquirySchema` backend. */
export const inquirySchema = z.object({
	name: z.string().trim().min(1, 'Please fill in every field.').max(200),
	email: z
		.string()
		.trim()
		.min(1, 'Please fill in every field.')
		.max(320)
		.regex(emailPattern, 'Please enter a valid email address.'),
	subject: z.string().trim().min(1, 'Please fill in every field.').max(200),
	message: z.string().trim().min(1, 'Please fill in every field.').max(5000)
});

/** Login admin — username + password wajib terisi. */
export const loginSchema = z.object({
	username: z.string().trim().min(1, 'Isi username.').max(200),
	password: z.string().min(1, 'Isi password.').max(200)
});
