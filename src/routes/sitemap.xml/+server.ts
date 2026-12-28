import {
	site,
	toIsoDate,
	services as fallbackServices,
	projects as fallbackProjects,
	posts as fallbackPosts,
	servicesId as fallbackServicesId,
	projectsId as fallbackProjectsId,
	postsId as fallbackPostsId
} from '$lib/data';
import type { Lang } from '$lib/features/cms';
import type { Lang as DatabaseLang } from '$lib/db';
import { serviceService, projectService, postService } from '$lib/container';

// Sitemap DINAMIS: dibangun per-request dari konten API CMS (database), bukan
// di-prerender build-time — URL & lastmod konten baru langsung muncul tanpa
// rebuild image. API mati / timeout → fallback ke data bundle (halaman 200).
// Konten tetap di-cache sebentar (shared cache) agar beban API ditekan.
export const prerender = false;

/** Bentuk minimal item yang dibutuhkan sitemap (konten API & bundle sama-sama cocok). */
type SitemapItem = { slug: string; date?: string; year?: string };

type SitemapCollections = {
	services: SitemapItem[];
	projects: SitemapItem[];
	posts: SitemapItem[];
};

const STATIC_PATHS = ['', '/services', '/work', '/blog', '/jasa-pembuatan-website-jakarta'];

function lastmodFor(path: string, collections: SitemapCollections): string {
	const base = path.replace(/^\/id/, '');
	if (base.startsWith('/blog/')) {
		const post = collections.posts.find((postItem) => `/blog/${postItem.slug}` === base);
		return post?.date ? toIsoDate(post.date) : '';
	}
	if (base.startsWith('/work/')) {
		const project = collections.projects.find(
			(projectItem) => `/work/${projectItem.slug}` === base
		);
		return project?.year ? toIsoDate(project.year) : '';
	}
	// services & index pages carry no reliable change date — omit lastmod
	return '';
}

function pathsFor(collections: SitemapCollections): string[] {
	return [
		...STATIC_PATHS,
		...collections.services.map((service) => `/services/${service.slug}`),
		...collections.projects.map((project) => `/work/${project.slug}`),
		...collections.posts.map((post) => `/blog/${post.slug}`)
	];
}

async function collectionsFor(lang: Lang): Promise<SitemapCollections> {
	const targetLanguage: DatabaseLang = lang === 'id' ? 'ID' : 'EN';
	try {
		const [activeServices, activeProjects, activePosts] = await Promise.all([
			serviceService.listActiveServices(targetLanguage),
			projectService.listActiveProjects(targetLanguage),
			postService.listPublishedPosts(targetLanguage)
		]);

		return {
			services: activeServices.map((serviceRecord) => ({ slug: serviceRecord.slug })),
			projects: activeProjects.map((projectRecord) => ({
				slug: projectRecord.slug,
				year: projectRecord.year
			})),
			posts: activePosts.map((postRecord) => ({
				slug: postRecord.slug,
				date: postRecord.date
			}))
		};
	} catch (errorInstance: unknown) {
		console.error('Sitemap fallback to static bundle due to error:', errorInstance);
		return lang === 'id'
			? { services: fallbackServicesId, projects: fallbackProjectsId, posts: fallbackPostsId }
			: { services: fallbackServices, projects: fallbackProjects, posts: fallbackPosts };
	}
}

export async function GET(): Promise<Response> {
	const base = site.domain;
	const [enCollections, idCollections] = await Promise.all([
		collectionsFor('en'),
		collectionsFor('id')
	]);

	// English at the root, Indonesian mirrored under /id.
	const enPaths = pathsFor(enCollections);
	const paths = [...enPaths, ...enPaths.map((path) => `/id${path}`)];

	const urls = paths
		.map((path) => {
			const collections = path.startsWith('/id') ? idCollections : enCollections;
			const lastmod = lastmodFor(path, collections);
			return `  <url><loc>${base}${path}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}</url>`;
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(body, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			// Konten CMS berubah lewat admin — cache singkat + revalidate background.
			'cache-control': 's-maxage=3600, stale-while-revalidate=86400'
		}
	});
}
