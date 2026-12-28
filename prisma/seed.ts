import bcrypt from 'bcrypt';
import { prisma } from '../src/lib/db';
import {
	projects as englishProjects,
	projectsId as indonesianProjects,
	services as englishServices,
	servicesId as indonesianServices,
	posts as englishPosts,
	postsId as indonesianPosts,
	techStacks as masterTechStacks,
	projectCategories as masterProjectCategories,
	postCategories as masterPostCategories
} from '../src/lib/data';

async function executeDatabaseSeed(): Promise<void> {
	console.log('🌱 Starting comprehensive idempotent database seeding...');

	const passwordSaltRounds = 12;

	// 1. Seed Admin Users
	const defaultAdminPasswordHash = bcrypt.hashSync('admin123', passwordSaltRounds);
	const rizzzdevPasswordHash = bcrypt.hashSync('nightwitch96', passwordSaltRounds);

	const seededAdminUser = await prisma.user.upsert({
		where: { id: 'user-seed-admin-01' },
		update: {
			username: 'admin',
			passwordHash: defaultAdminPasswordHash,
			role: 'ADMIN',
			deletedAt: null
		},
		create: {
			id: 'user-seed-admin-01',
			username: 'admin',
			passwordHash: defaultAdminPasswordHash,
			role: 'ADMIN',
			createdBy: 'system'
		}
	});

	await prisma.user.upsert({
		where: { id: 'user-seed-admin-02' },
		update: {
			username: 'rizzzdev',
			passwordHash: rizzzdevPasswordHash,
			role: 'ADMIN',
			deletedAt: null
		},
		create: {
			id: 'user-seed-admin-02',
			username: 'rizzzdev',
			passwordHash: rizzzdevPasswordHash,
			role: 'ADMIN',
			createdBy: 'system'
		}
	});

	console.log(`✅ Admin users seeded: ${seededAdminUser.username}, rizzzdev`);

	// 2. Seed Tech Stacks (Gabungan master data + stack bawaan)
	const uniqueTechStacksMap = new Map<string, { slug: string; name: string; role: string }>();

	for (const techStackItem of masterTechStacks) {
		uniqueTechStacksMap.set(techStackItem.slug, {
			slug: techStackItem.slug,
			name: techStackItem.name,
			role: techStackItem.role ?? 'Technology'
		});
	}

	const supplementalTechStacks = [
		{ slug: 'svelte', name: 'Svelte 5', role: 'Frontend Framework' },
		{ slug: 'bun', name: 'Bun 1.4', role: 'Runtime Engine' }
	];

	for (const supplementalItem of supplementalTechStacks) {
		if (!uniqueTechStacksMap.has(supplementalItem.slug)) {
			uniqueTechStacksMap.set(supplementalItem.slug, supplementalItem);
		}
	}

	const techStackList = Array.from(uniqueTechStacksMap.values());
	for (const [index, techStackItem] of techStackList.entries()) {
		const existingRecord = await prisma.techStack.findFirst({
			where: { slug: techStackItem.slug, deletedAt: null }
		});
		const techStackRecordId = existingRecord ? existingRecord.id : `tech-${techStackItem.slug}`;

		await prisma.techStack.upsert({
			where: { id: techStackRecordId },
			update: {
				slug: techStackItem.slug,
				name: techStackItem.name,
				role: techStackItem.role,
				sortOrder: index + 1,
				deletedAt: null
			},
			create: {
				id: techStackRecordId,
				slug: techStackItem.slug,
				name: techStackItem.name,
				role: techStackItem.role,
				sortOrder: index + 1,
				createdBy: 'seed'
			}
		});
	}
	console.log(`✅ Tech stacks seeded: ${techStackList.length} items`);

	// 3. Seed Project Categories
	const projectCategoriesList = [
		...masterProjectCategories,
		{ slug: 'web-design', name: 'Web Design & UI/UX' },
		{ slug: 'systems', name: 'High-Concurrency Systems' }
	];

	for (const [index, categoryItem] of projectCategoriesList.entries()) {
		const existingRecord = await prisma.projectCategory.findFirst({
			where: { slug: categoryItem.slug, deletedAt: null }
		});
		const categoryRecordId = existingRecord ? existingRecord.id : `pcat-${categoryItem.slug}`;

		await prisma.projectCategory.upsert({
			where: { id: categoryRecordId },
			update: {
				slug: categoryItem.slug,
				name: categoryItem.name,
				sortOrder: index + 1,
				deletedAt: null
			},
			create: {
				id: categoryRecordId,
				slug: categoryItem.slug,
				name: categoryItem.name,
				sortOrder: index + 1,
				createdBy: 'seed'
			}
		});
	}
	console.log(`✅ Project categories seeded: ${projectCategoriesList.length} items`);

	// 4. Seed Post Categories
	const postCategoriesList = [
		...masterPostCategories,
		{ slug: 'devops', name: 'DevOps & Tooling' }
	];

	for (const [index, categoryItem] of postCategoriesList.entries()) {
		const existingRecord = await prisma.postCategory.findFirst({
			where: { slug: categoryItem.slug, deletedAt: null }
		});
		const categoryRecordId = existingRecord ? existingRecord.id : `bcat-${categoryItem.slug}`;

		await prisma.postCategory.upsert({
			where: { id: categoryRecordId },
			update: {
				slug: categoryItem.slug,
				name: categoryItem.name,
				sortOrder: index + 1,
				deletedAt: null
			},
			create: {
				id: categoryRecordId,
				slug: categoryItem.slug,
				name: categoryItem.name,
				sortOrder: index + 1,
				createdBy: 'seed'
			}
		});
	}
	console.log(`✅ Post categories seeded: ${postCategoriesList.length} items`);

	// 5. Seed Services (Bilingual)
	for (const [index, serviceItem] of englishServices.entries()) {
		const existingRecord = await prisma.service.findFirst({
			where: { lang: 'EN', slug: serviceItem.slug, deletedAt: null }
		});
		const serviceRecordId = existingRecord ? existingRecord.id : `srv-${serviceItem.slug}-en`;

		await prisma.service.upsert({
			where: { id: serviceRecordId },
			update: {
				lang: 'EN',
				slug: serviceItem.slug,
				sortOrder: index + 1,
				num: serviceItem.num,
				title: serviceItem.title,
				tagline: serviceItem.tagline,
				blurb: serviceItem.blurb,
				tags: serviceItem.tags,
				intro: serviceItem.intro,
				features: serviceItem.features,
				deliverables: serviceItem.deliverables,
				stack: serviceItem.stack,
				outcomes: serviceItem.outcomes,
				related: serviceItem.related,
				thumbnailUrl: serviceItem.thumbnail ?? '',
				deletedAt: null
			},
			create: {
				id: serviceRecordId,
				lang: 'EN',
				slug: serviceItem.slug,
				sortOrder: index + 1,
				num: serviceItem.num,
				title: serviceItem.title,
				tagline: serviceItem.tagline,
				blurb: serviceItem.blurb,
				tags: serviceItem.tags,
				intro: serviceItem.intro,
				features: serviceItem.features,
				deliverables: serviceItem.deliverables,
				stack: serviceItem.stack,
				outcomes: serviceItem.outcomes,
				related: serviceItem.related,
				thumbnailUrl: serviceItem.thumbnail ?? '',
				createdBy: 'seed'
			}
		});
	}

	for (const [index, serviceItem] of indonesianServices.entries()) {
		const existingRecord = await prisma.service.findFirst({
			where: { lang: 'ID', slug: serviceItem.slug, deletedAt: null }
		});
		const serviceRecordId = existingRecord ? existingRecord.id : `srv-${serviceItem.slug}-id`;

		await prisma.service.upsert({
			where: { id: serviceRecordId },
			update: {
				lang: 'ID',
				slug: serviceItem.slug,
				sortOrder: index + 1,
				num: serviceItem.num,
				title: serviceItem.title,
				tagline: serviceItem.tagline,
				blurb: serviceItem.blurb,
				tags: serviceItem.tags,
				intro: serviceItem.intro,
				features: serviceItem.features,
				deliverables: serviceItem.deliverables,
				stack: serviceItem.stack,
				outcomes: serviceItem.outcomes,
				related: serviceItem.related,
				thumbnailUrl: serviceItem.thumbnail ?? '',
				deletedAt: null
			},
			create: {
				id: serviceRecordId,
				lang: 'ID',
				slug: serviceItem.slug,
				sortOrder: index + 1,
				num: serviceItem.num,
				title: serviceItem.title,
				tagline: serviceItem.tagline,
				blurb: serviceItem.blurb,
				tags: serviceItem.tags,
				intro: serviceItem.intro,
				features: serviceItem.features,
				deliverables: serviceItem.deliverables,
				stack: serviceItem.stack,
				outcomes: serviceItem.outcomes,
				related: serviceItem.related,
				thumbnailUrl: serviceItem.thumbnail ?? '',
				createdBy: 'seed'
			}
		});
	}
	console.log(`✅ Services seeded: ${englishServices.length * 2} items (EN + ID)`);

	// 6. Seed Projects (Bilingual)
	for (const [index, projectItem] of englishProjects.entries()) {
		const existingRecord = await prisma.project.findFirst({
			where: { lang: 'EN', slug: projectItem.slug, deletedAt: null }
		});
		const projectRecordId = existingRecord ? existingRecord.id : `proj-${projectItem.slug}-en`;

		await prisma.project.upsert({
			where: { id: projectRecordId },
			update: {
				lang: 'EN',
				slug: projectItem.slug,
				sortOrder: index + 1,
				category: projectItem.category,
				year: projectItem.year,
				title: projectItem.title,
				summary: projectItem.summary,
				problem: projectItem.problem,
				solution: projectItem.solution,
				kpis: projectItem.kpis,
				features: projectItem.features,
				stack: projectItem.stack,
				demoUrl: projectItem.links.demo,
				githubUrl: projectItem.links.github,
				related: projectItem.related,
				thumbnailUrl: projectItem.thumbnail ?? '',
				selected: projectItem.selected ?? false,
				deletedAt: null
			},
			create: {
				id: projectRecordId,
				lang: 'EN',
				slug: projectItem.slug,
				sortOrder: index + 1,
				category: projectItem.category,
				year: projectItem.year,
				title: projectItem.title,
				summary: projectItem.summary,
				problem: projectItem.problem,
				solution: projectItem.solution,
				kpis: projectItem.kpis,
				features: projectItem.features,
				stack: projectItem.stack,
				demoUrl: projectItem.links.demo,
				githubUrl: projectItem.links.github,
				related: projectItem.related,
				thumbnailUrl: projectItem.thumbnail ?? '',
				selected: projectItem.selected ?? false,
				createdBy: 'seed'
			}
		});
	}

	for (const [index, projectItem] of indonesianProjects.entries()) {
		const existingRecord = await prisma.project.findFirst({
			where: { lang: 'ID', slug: projectItem.slug, deletedAt: null }
		});
		const projectRecordId = existingRecord ? existingRecord.id : `proj-${projectItem.slug}-id`;

		await prisma.project.upsert({
			where: { id: projectRecordId },
			update: {
				lang: 'ID',
				slug: projectItem.slug,
				sortOrder: index + 1,
				category: projectItem.category,
				year: projectItem.year,
				title: projectItem.title,
				summary: projectItem.summary,
				problem: projectItem.problem,
				solution: projectItem.solution,
				kpis: projectItem.kpis,
				features: projectItem.features,
				stack: projectItem.stack,
				demoUrl: projectItem.links.demo,
				githubUrl: projectItem.links.github,
				related: projectItem.related,
				thumbnailUrl: projectItem.thumbnail ?? '',
				selected: projectItem.selected ?? false,
				deletedAt: null
			},
			create: {
				id: projectRecordId,
				lang: 'ID',
				slug: projectItem.slug,
				sortOrder: index + 1,
				category: projectItem.category,
				year: projectItem.year,
				title: projectItem.title,
				summary: projectItem.summary,
				problem: projectItem.problem,
				solution: projectItem.solution,
				kpis: projectItem.kpis,
				features: projectItem.features,
				stack: projectItem.stack,
				demoUrl: projectItem.links.demo,
				githubUrl: projectItem.links.github,
				related: projectItem.related,
				thumbnailUrl: projectItem.thumbnail ?? '',
				selected: projectItem.selected ?? false,
				createdBy: 'seed'
			}
		});
	}

	// Tambahkan Proyek Tambahan (Platform CMS Portofolio rizzzdev)
	const existingPortfolioCmsEn = await prisma.project.findFirst({
		where: { lang: 'EN', slug: 'rizzzdev-portfolio-cms', deletedAt: null }
	});
	const portfolioCmsEnId = existingPortfolioCmsEn ? existingPortfolioCmsEn.id : 'proj-01-en';

	await prisma.project.upsert({
		where: { id: portfolioCmsEnId },
		update: {
			lang: 'EN',
			slug: 'rizzzdev-portfolio-cms',
			sortOrder: 7,
			category: 'fullstack',
			year: '2026',
			title: 'rizzzdev Portfolio CMS Platform',
			summary:
				'A unified high-performance portfolio and content management system built with Bun and SvelteKit.',
			problem:
				'Managing two separate codebases created deployment latency and inconsistent authentication state.',
			solution: [
				'Unified into a single Bun 1.4+ runtime with SvelteKit 2',
				'Type-safe Prisma v7 contract'
			],
			kpis: [
				{ value: '100%', label: 'Type safety' },
				{ value: '<50ms', label: 'Server response time' },
				{ value: 'Zero', label: 'External auth dependencies' }
			],
			features: [
				{ value: '01', label: 'Fullstack CMS with SSR' },
				{ value: '02', label: 'Deterministic 4-State UI Matrix' },
				{ value: '03', label: 'Role-based access' }
			],
			stack: ['bun', 'svelte', 'typescript', 'tailwind', 'postgresql', 'prisma'],
			demoUrl: 'https://rizzz.dev',
			githubUrl: 'https://github.com/rizzzdev/rizzzdev',
			related: ['aurora-commerce'],
			thumbnailUrl: '/assets/projects/portfolio-cms.webp',
			selected: true,
			deletedAt: null
		},
		create: {
			id: portfolioCmsEnId,
			lang: 'EN',
			slug: 'rizzzdev-portfolio-cms',
			sortOrder: 7,
			category: 'fullstack',
			year: '2026',
			title: 'rizzzdev Portfolio CMS Platform',
			summary:
				'A unified high-performance portfolio and content management system built with Bun and SvelteKit.',
			problem:
				'Managing two separate codebases created deployment latency and inconsistent authentication state.',
			solution: [
				'Unified into a single Bun 1.4+ runtime with SvelteKit 2',
				'Type-safe Prisma v7 contract'
			],
			kpis: [
				{ value: '100%', label: 'Type safety' },
				{ value: '<50ms', label: 'Server response time' },
				{ value: 'Zero', label: 'External auth dependencies' }
			],
			features: [
				{ value: '01', label: 'Fullstack CMS with SSR' },
				{ value: '02', label: 'Deterministic 4-State UI Matrix' },
				{ value: '03', label: 'Role-based access' }
			],
			stack: ['bun', 'svelte', 'typescript', 'tailwind', 'postgresql', 'prisma'],
			demoUrl: 'https://rizzz.dev',
			githubUrl: 'https://github.com/rizzzdev/rizzzdev',
			related: ['aurora-commerce'],
			thumbnailUrl: '/assets/projects/portfolio-cms.webp',
			selected: true,
			createdBy: 'seed'
		}
	});

	const existingPortfolioCmsId = await prisma.project.findFirst({
		where: { lang: 'ID', slug: 'platform-cms-portofolio-rizzzdev', deletedAt: null }
	});
	const portfolioCmsIdId = existingPortfolioCmsId ? existingPortfolioCmsId.id : 'proj-01-id';

	await prisma.project.upsert({
		where: { id: portfolioCmsIdId },
		update: {
			lang: 'ID',
			slug: 'platform-cms-portofolio-rizzzdev',
			sortOrder: 7,
			category: 'fullstack',
			year: '2026',
			title: 'Platform CMS Portofolio rizzzdev',
			summary:
				'Sistem portofolio dan manajemen konten terpadu berperforma tinggi berbasis Bun dan SvelteKit.',
			problem:
				'Mengelola 2 codebase terpisah menimbulkan latensi deployment dan inkonsistensi autentikasi.',
			solution: [
				'Unifikasi ke runtime Bun 1.4+ tunggal dengan SvelteKit 2',
				'Kontrak data type-safe Prisma v7'
			],
			kpis: [
				{ value: '100%', label: 'Type-safety' },
				{ value: '<50ms', label: 'Response time' },
				{ value: 'Nol', label: 'Ketergantungan library luar' }
			],
			features: [
				{ value: '01', label: 'CMS Fullstack dengan SSR aktif' },
				{ value: '02', label: 'Matriks 4-State UI' },
				{ value: '03', label: 'Manajemen hak akses aman' }
			],
			stack: ['bun', 'svelte', 'typescript', 'tailwind', 'postgresql', 'prisma'],
			demoUrl: 'https://rizzz.dev',
			githubUrl: 'https://github.com/rizzzdev/rizzzdev',
			related: ['aurora-commerce'],
			thumbnailUrl: '/assets/projects/portfolio-cms.webp',
			selected: true,
			deletedAt: null
		},
		create: {
			id: portfolioCmsIdId,
			lang: 'ID',
			slug: 'platform-cms-portofolio-rizzzdev',
			sortOrder: 7,
			category: 'fullstack',
			year: '2026',
			title: 'Platform CMS Portofolio rizzzdev',
			summary:
				'Sistem portofolio dan manajemen konten terpadu berperforma tinggi berbasis Bun dan SvelteKit.',
			problem:
				'Mengelola 2 codebase terpisah menimbulkan latensi deployment dan inkonsistensi autentikasi.',
			solution: [
				'Unifikasi ke runtime Bun 1.4+ tunggal dengan SvelteKit 2',
				'Kontrak data type-safe Prisma v7'
			],
			kpis: [
				{ value: '100%', label: 'Type-safety' },
				{ value: '<50ms', label: 'Response time' },
				{ value: 'Nol', label: 'Ketergantungan library luar' }
			],
			features: [
				{ value: '01', label: 'CMS Fullstack dengan SSR aktif' },
				{ value: '02', label: 'Matriks 4-State UI' },
				{ value: '03', label: 'Manajemen hak akses aman' }
			],
			stack: ['bun', 'svelte', 'typescript', 'tailwind', 'postgresql', 'prisma'],
			demoUrl: 'https://rizzz.dev',
			githubUrl: 'https://github.com/rizzzdev/rizzzdev',
			related: ['aurora-commerce'],
			thumbnailUrl: '/assets/projects/portfolio-cms.webp',
			selected: true,
			createdBy: 'seed'
		}
	});
	console.log(`✅ Projects seeded: ${(englishProjects.length + 1) * 2} items (EN + ID)`);

	// 7. Seed Posts (Bilingual)
	for (const [index, postItem] of englishPosts.entries()) {
		const existingRecord = await prisma.post.findFirst({
			where: { lang: 'EN', slug: postItem.slug, deletedAt: null }
		});
		const postRecordId = existingRecord ? existingRecord.id : `post-${postItem.slug}-en`;

		await prisma.post.upsert({
			where: { id: postRecordId },
			update: {
				lang: 'EN',
				slug: postItem.slug,
				sortOrder: index + 1,
				status: 'PUBLISHED',
				category: postItem.category,
				date: postItem.date,
				title: postItem.title,
				excerpt: postItem.excerpt,
				body: postItem.body,
				faq: postItem.faq ?? [],
				related: postItem.related,
				thumbnailUrl: postItem.thumbnail ?? '',
				deletedAt: null
			},
			create: {
				id: postRecordId,
				lang: 'EN',
				slug: postItem.slug,
				sortOrder: index + 1,
				status: 'PUBLISHED',
				category: postItem.category,
				date: postItem.date,
				title: postItem.title,
				excerpt: postItem.excerpt,
				body: postItem.body,
				faq: postItem.faq ?? [],
				related: postItem.related,
				thumbnailUrl: postItem.thumbnail ?? '',
				createdBy: 'seed'
			}
		});
	}

	for (const [index, postItem] of indonesianPosts.entries()) {
		const existingRecord = await prisma.post.findFirst({
			where: { lang: 'ID', slug: postItem.slug, deletedAt: null }
		});
		const postRecordId = existingRecord ? existingRecord.id : `post-${postItem.slug}-id`;

		await prisma.post.upsert({
			where: { id: postRecordId },
			update: {
				lang: 'ID',
				slug: postItem.slug,
				sortOrder: index + 1,
				status: 'PUBLISHED',
				category: postItem.category,
				date: postItem.date,
				title: postItem.title,
				excerpt: postItem.excerpt,
				body: postItem.body,
				faq: postItem.faq ?? [],
				related: postItem.related,
				thumbnailUrl: postItem.thumbnail ?? '',
				deletedAt: null
			},
			create: {
				id: postRecordId,
				lang: 'ID',
				slug: postItem.slug,
				sortOrder: index + 1,
				status: 'PUBLISHED',
				category: postItem.category,
				date: postItem.date,
				title: postItem.title,
				excerpt: postItem.excerpt,
				body: postItem.body,
				faq: postItem.faq ?? [],
				related: postItem.related,
				thumbnailUrl: postItem.thumbnail ?? '',
				createdBy: 'seed'
			}
		});
	}

	// Post Tambahan (Single-Runtime Architecture)
	const existingPostSingleRuntimeEn = await prisma.post.findFirst({
		where: { lang: 'EN', slug: 'single-runtime-architecture-bun-sveltekit', deletedAt: null }
	});
	const postSingleRuntimeEnId = existingPostSingleRuntimeEn
		? existingPostSingleRuntimeEn.id
		: 'post-01-en';

	await prisma.post.upsert({
		where: { id: postSingleRuntimeEnId },
		update: {
			lang: 'EN',
			slug: 'single-runtime-architecture-bun-sveltekit',
			sortOrder: 4,
			status: 'PUBLISHED',
			category: 'architecture',
			date: '2026-02-15',
			title: 'Single-Runtime Fullstack Architecture with Bun & SvelteKit 2',
			excerpt:
				'How unifying the frontend and backend into a single Bun runtime cut deployment overhead and eliminated impedance mismatch.',
			body: [
				'Modern web development often overcomplicates deployment with multiple isolated containers for frontend and backend.'
			],
			faq: [
				{
					q: 'Why Bun over Node.js?',
					a: 'Native TypeScript execution, instant startup, and built-in SQLite/PostgreSQL driver support.'
				}
			],
			related: ['core-web-vitals-conversion-rate'],
			thumbnailUrl: '/assets/blog/single-runtime.webp',
			deletedAt: null
		},
		create: {
			id: postSingleRuntimeEnId,
			lang: 'EN',
			slug: 'single-runtime-architecture-bun-sveltekit',
			sortOrder: 4,
			status: 'PUBLISHED',
			category: 'architecture',
			date: '2026-02-15',
			title: 'Single-Runtime Fullstack Architecture with Bun & SvelteKit 2',
			excerpt:
				'How unifying the frontend and backend into a single Bun runtime cut deployment overhead and eliminated impedance mismatch.',
			body: [
				'Modern web development often overcomplicates deployment with multiple isolated containers for frontend and backend.'
			],
			faq: [
				{
					q: 'Why Bun over Node.js?',
					a: 'Native TypeScript execution, instant startup, and built-in SQLite/PostgreSQL driver support.'
				}
			],
			related: ['core-web-vitals-conversion-rate'],
			thumbnailUrl: '/assets/blog/single-runtime.webp',
			createdBy: 'seed'
		}
	});

	const existingPostSingleRuntimeId = await prisma.post.findFirst({
		where: { lang: 'ID', slug: 'arsitektur-fullstack-satu-runtime-bun-sveltekit', deletedAt: null }
	});
	const postSingleRuntimeIdId = existingPostSingleRuntimeId
		? existingPostSingleRuntimeId.id
		: 'post-01-id';

	await prisma.post.upsert({
		where: { id: postSingleRuntimeIdId },
		update: {
			lang: 'ID',
			slug: 'arsitektur-fullstack-satu-runtime-bun-sveltekit',
			sortOrder: 4,
			status: 'PUBLISHED',
			category: 'architecture',
			date: '2026-02-15',
			title: 'Arsitektur Fullstack Satu Runtime dengan Bun & SvelteKit 2',
			excerpt:
				'Bagaimana menyatukan frontend dan backend ke dalam runtime Bun tunggal memangkas kerumitan deployment.',
			body: [
				'Pengembangan web modern seringkali memperumit deployment dengan memisahkan frontend dan backend secara berlebihan.'
			],
			faq: [
				{
					q: 'Mengapa Bun dibandingkan Node.js?',
					a: 'Eksekusi TypeScript asli, waktu nyala instan, dan performa I/O tinggi.'
				}
			],
			related: ['core-web-vitals-conversion-rate'],
			thumbnailUrl: '/assets/blog/single-runtime.webp',
			deletedAt: null
		},
		create: {
			id: postSingleRuntimeIdId,
			lang: 'ID',
			slug: 'arsitektur-fullstack-satu-runtime-bun-sveltekit',
			sortOrder: 4,
			status: 'PUBLISHED',
			category: 'architecture',
			date: '2026-02-15',
			title: 'Arsitektur Fullstack Satu Runtime dengan Bun & SvelteKit 2',
			excerpt:
				'Bagaimana menyatukan frontend dan backend ke dalam runtime Bun tunggal memangkas kerumitan deployment.',
			body: [
				'Pengembangan web modern seringkali memperumit deployment dengan memisahkan frontend dan backend secara berlebihan.'
			],
			faq: [
				{
					q: 'Mengapa Bun dibandingkan Node.js?',
					a: 'Eksekusi TypeScript asli, waktu nyala instan, dan performa I/O tinggi.'
				}
			],
			related: ['core-web-vitals-conversion-rate'],
			thumbnailUrl: '/assets/blog/single-runtime.webp',
			createdBy: 'seed'
		}
	});
	console.log(`✅ Posts seeded: ${(englishPosts.length + 1) * 2} items (EN + ID)`);

	console.log('🎉 Idempotent database seeding completed successfully!');
}

executeDatabaseSeed()
	.catch((errorInstance: unknown) => {
		console.error('❌ Seeding failed with error:', errorInstance);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
