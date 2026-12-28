/**
 * Master data (shared, tanpa dimensi bahasa) — satu sumber kebenaran untuk
 * fallback statis, CV generator, dan `prisma/seed.ts`.
 */

export interface MasterItem {
	slug: string;
	name: string;
	/**
	 * Keterangan singkat (mis. "Framework", "Database") — dipakai tech stacks
	 * (grid About "stack I trust" + pengelompokan skill CV di features/cv).
	 */
	role?: string;
}

/** Tech stack aktif yang dipakai di layanan & proyek — slug dipakai field `stack`. */
export const techStacks: MasterItem[] = [
	{ slug: 'typescript', name: 'TypeScript', role: 'Language' },
	{ slug: 'svelte', name: 'Svelte 5 / SvelteKit', role: 'Framework' },
	{ slug: 'nextjs', name: 'Next.js', role: 'Framework' },
	{ slug: 'react', name: 'React', role: 'UI Library' },
	{ slug: 'tailwind', name: 'Tailwind CSS', role: 'Styling' },
	{ slug: 'framer-motion', name: 'Framer Motion', role: 'Animation' },
	{ slug: 'storybook', name: 'Storybook', role: 'UI Development' },
	{ slug: 'playwright', name: 'Playwright', role: 'Testing' },
	{ slug: 'bun', name: 'Bun', role: 'Runtime' },
	{ slug: 'nodejs', name: 'Node.js', role: 'Runtime' },
	{ slug: 'postgresql', name: 'PostgreSQL', role: 'Database' },
	{ slug: 'prisma', name: 'Prisma', role: 'ORM' },
	{ slug: 'redis', name: 'Redis', role: 'Cache' },
	{ slug: 'graphql', name: 'GraphQL', role: 'API' },
	{ slug: 'websocket', name: 'WebSocket', role: 'Realtime' },
	{ slug: 'd3', name: 'D3', role: 'Data Visualization' },
	{ slug: 'git', name: 'Git & GitHub', role: 'Version Control' },
	{ slug: 'docker', name: 'Docker', role: 'Containers' },
	{ slug: 'nginx', name: 'Nginx', role: 'Infrastructure' },
	{ slug: 'cloudflare', name: 'Cloudflare', role: 'Edge Network' },
	{ slug: 'vercel', name: 'Vercel', role: 'Deployment' },
	{ slug: 'aws', name: 'AWS', role: 'Cloud' },
	{ slug: 'grafana', name: 'Grafana', role: 'Monitoring' },
	{ slug: 'midtrans', name: 'Midtrans', role: 'Payments' },
	{ slug: 'stripe', name: 'Stripe', role: 'Payments' },
	{ slug: 'sanity', name: 'Sanity', role: 'CMS' }
];

/** Kategori post — 5 kategori aktif (seluruh tab filter /blog terisi). */
export const postCategories: MasterItem[] = [
	{ slug: 'business-strategy', name: 'Business & ROI' },
	{ slug: 'architecture', name: 'Architecture & Security' },
	{ slug: 'performance', name: 'Performance' },
	{ slug: 'frontend', name: 'Frontend & UX' },
	{ slug: 'mentoring', name: 'Study & Mentoring' }
];

/** Kategori proyek — siap untuk pengisian manual Works lewat CMS. */
export const projectCategories: MasterItem[] = [
	{ slug: 'fullstack', name: 'Fullstack Web App' },
	{ slug: 'frontend', name: 'Frontend & Website' },
	{ slug: 'architecture', name: 'Performance & Rescue' },
	{ slug: 'mentoring', name: 'Student & Learning' }
];
