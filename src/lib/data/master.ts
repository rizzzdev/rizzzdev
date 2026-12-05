/**
 * Master data (shared, tanpa dimensi bahasa) — fallback statis saat API mati.
 * Sumber kebenaran runtime adalah API CMS (GET /tech-stacks, /post-categories,
 * /project-categories); daftar ini dipakai seed API dan resolve nama di bundle.
 */

export interface MasterItem {
	slug: string;
	name: string;
	/**
	 * Keterangan singkat (mis. "Framework", "Database") — hanya dipakai tech
	 * stacks (grid About "stack I trust" + marquee). Kategori tidak punya role.
	 */
	role?: string;
}

/** Tech stack yang pernah dipakai di proyek/layanan — slug dipakai field `stack`. */
export const techStacks: MasterItem[] = [
	{ slug: 'nextjs', name: 'Next.js', role: 'Framework' },
	{ slug: 'react', name: 'React', role: 'UI Library' },
	{ slug: 'typescript', name: 'TypeScript', role: 'Language' },
	{ slug: 'nodejs', name: 'Node.js', role: 'Runtime' },
	{ slug: 'postgresql', name: 'PostgreSQL', role: 'Database' },
	{ slug: 'prisma', name: 'Prisma', role: 'ORM' },
	{ slug: 'tailwind', name: 'Tailwind CSS', role: 'Styling' },
	{ slug: 'framer-motion', name: 'Framer Motion', role: 'Animation' },
	{ slug: 'storybook', name: 'Storybook', role: 'UI Development' },
	{ slug: 'stripe', name: 'Stripe', role: 'Payments' },
	{ slug: 'redis', name: 'Redis', role: 'Cache' },
	{ slug: 'vercel', name: 'Vercel', role: 'Deployment' },
	{ slug: 'aws', name: 'AWS', role: 'Cloud' },
	{ slug: 'sanity', name: 'Sanity', role: 'CMS' },
	{ slug: 'graphql', name: 'GraphQL', role: 'API' },
	{ slug: 'd3', name: 'D3', role: 'Data Visualization' },
	{ slug: 'websocket', name: 'WebSocket', role: 'Realtime' },
	{ slug: 'cloudflare', name: 'Cloudflare', role: 'Edge Network' },
	{ slug: 'terraform', name: 'Terraform', role: 'Infrastructure' },
	{ slug: 'grafana', name: 'Grafana', role: 'Monitoring' },
	{ slug: 'go', name: 'Go', role: 'Language' },
	{ slug: 'kafka', name: 'Kafka', role: 'Streaming' },
	{ slug: 'docker', name: 'Docker', role: 'Containers' }
];

/** Kategori post — slug dipakai field `category` di Post. */
export const postCategories: MasterItem[] = [
	{ slug: 'performance', name: 'Performance' },
	{ slug: 'architecture', name: 'Architecture' },
	{ slug: 'frontend', name: 'Frontend' }
];

/** Kategori proyek — slug dipakai field `category` di Project. */
export const projectCategories: MasterItem[] = [
	{ slug: 'fullstack', name: 'Fullstack' },
	{ slug: 'frontend', name: 'Frontend' },
	{ slug: 'architecture', name: 'Architecture' }
];
