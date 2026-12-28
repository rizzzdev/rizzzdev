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

	// 1. Seed Admin Users (passwordHash hanya di-set saat create agar password produksi yang sudah diubah tidak tertimpa)
	const defaultAdminPasswordHash = bcrypt.hashSync(
		process.env.SEED_ADMIN_PASSWORD ?? 'admin123',
		passwordSaltRounds
	);
	const rizzzdevPasswordHash = bcrypt.hashSync(
		process.env.SEED_RIZZ_PASSWORD ?? 'nightwitch96',
		passwordSaltRounds
	);

	const seededAdminUser = await prisma.user.upsert({
		where: { id: 'user-seed-admin-01' },
		update: {
			username: 'admin',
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

	// 2. Seed Tech Stacks (Single source of truth: src/lib/data/master.ts)
	const activeTechSlugs = masterTechStacks.map((item) => item.slug);
	await prisma.techStack.updateMany({
		where: {
			createdBy: 'seed',
			deletedAt: null,
			slug: { notIn: activeTechSlugs }
		},
		data: { deletedAt: new Date(), deletedBy: 'seed' }
	});

	for (const [index, techStackItem] of masterTechStacks.entries()) {
		const existingRecord = await prisma.techStack.findFirst({
			where: { slug: techStackItem.slug, deletedAt: null }
		});
		const techStackRecordId = existingRecord ? existingRecord.id : `tech-${techStackItem.slug}`;

		await prisma.techStack.upsert({
			where: { id: techStackRecordId },
			update: {
				slug: techStackItem.slug,
				name: techStackItem.name,
				role: techStackItem.role ?? 'Technology',
				sortOrder: index + 1,
				deletedAt: null
			},
			create: {
				id: techStackRecordId,
				slug: techStackItem.slug,
				name: techStackItem.name,
				role: techStackItem.role ?? 'Technology',
				sortOrder: index + 1,
				createdBy: 'seed'
			}
		});
	}
	console.log(`✅ Tech stacks seeded: ${masterTechStacks.length} items`);

	// 3. Seed Project Categories (Single source of truth: src/lib/data/master.ts)
	const activeProjectCategorySlugs = masterProjectCategories.map((item) => item.slug);
	await prisma.projectCategory.updateMany({
		where: {
			createdBy: 'seed',
			deletedAt: null,
			slug: { notIn: activeProjectCategorySlugs }
		},
		data: { deletedAt: new Date(), deletedBy: 'seed' }
	});

	for (const [index, categoryItem] of masterProjectCategories.entries()) {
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
	console.log(`✅ Project categories seeded: ${masterProjectCategories.length} items`);

	// 4. Seed Post Categories (Single source of truth: src/lib/data/master.ts)
	const activePostCategorySlugs = masterPostCategories.map((item) => item.slug);
	await prisma.postCategory.updateMany({
		where: {
			createdBy: 'seed',
			deletedAt: null,
			slug: { notIn: activePostCategorySlugs }
		},
		data: { deletedAt: new Date(), deletedBy: 'seed' }
	});

	for (const [index, categoryItem] of masterPostCategories.entries()) {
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
	console.log(`✅ Post categories seeded: ${masterPostCategories.length} items`);

	// 5. Seed Services (Bilingual EN + ID — 6 SMART Services)
	const activeEnglishServiceSlugs = englishServices.map((item) => item.slug);
	await prisma.service.updateMany({
		where: {
			lang: 'EN',
			createdBy: 'seed',
			deletedAt: null,
			slug: { notIn: activeEnglishServiceSlugs }
		},
		data: { deletedAt: new Date(), deletedBy: 'seed' }
	});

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

	const activeIndonesianServiceSlugs = indonesianServices.map((item) => item.slug);
	await prisma.service.updateMany({
		where: {
			lang: 'ID',
			createdBy: 'seed',
			deletedAt: null,
			slug: { notIn: activeIndonesianServiceSlugs }
		},
		data: { deletedAt: new Date(), deletedBy: 'seed' }
	});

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

	// 6. Works (Projects) — Dikelola manual via CMS; seeding dummy dilewati secara default
	if (process.env.SEED_SAMPLE_PROJECTS === 'true' && englishProjects.length > 0) {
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
		console.log(`✅ Projects seeded: ${englishProjects.length * 2} items (EN + ID)`);
	} else {
		console.log(
			'⏭️  Projects seeding skipped (Works are managed manually via CMS; set SEED_SAMPLE_PROJECTS=true to override).'
		);
	}

	// 7. Seed Posts (Bilingual EN + ID — 8 Credible & Persuasive Articles)
	const activeEnglishPostSlugs = englishPosts.map((item) => item.slug);
	await prisma.post.updateMany({
		where: {
			lang: 'EN',
			createdBy: 'seed',
			deletedAt: null,
			slug: { notIn: activeEnglishPostSlugs }
		},
		data: { deletedAt: new Date(), deletedBy: 'seed' }
	});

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

	const activeIndonesianPostSlugs = indonesianPosts.map((item) => item.slug);
	await prisma.post.updateMany({
		where: {
			lang: 'ID',
			createdBy: 'seed',
			deletedAt: null,
			slug: { notIn: activeIndonesianPostSlugs }
		},
		data: { deletedAt: new Date(), deletedBy: 'seed' }
	});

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
	console.log(`✅ Posts seeded: ${englishPosts.length * 2} items (EN + ID)`);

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
