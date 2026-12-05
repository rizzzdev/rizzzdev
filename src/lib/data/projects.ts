import type { Project } from './types';

export const projects: Project[] = [
	{
		slug: 'aurora-commerce',
		category: 'fullstack',
		year: '2025',
		title: 'Aurora Commerce',
		summary:
			'Sub-second checkout and Stripe billing that remove sales friction — an admin suite powering 120k monthly orders.',
		problem:
			'Aurora was a growing D2C brand drowning in manual order handling. Their legacy platform buckled during flash sales, and every discount campaign meant hours of spreadsheet work.',
		solution: [
			'I rebuilt the storefront and checkout on a headless stack, automated billing and refunds with Stripe, and gave the operations team an admin suite that handles the entire order lifecycle.'
		],
		kpis: [
			{ value: '0.8s', label: 'Average checkout time' },
			{ value: '120k', label: 'Monthly orders handled' },
			{ value: '99.9%', label: 'Uptime during peak sales' }
		],
		features: [
			{ value: '01', label: 'Sub-second checkout flow optimized end to end' },
			{ value: '02', label: 'Stripe billing automation — subscriptions, refunds, invoices' },
			{ value: '03', label: 'Admin suite for orders, inventory and campaigns' },
			{ value: '04', label: 'Edge-rendered storefront surviving flash-sale traffic' }
		],
		stack: ['nextjs', 'react', 'stripe', 'postgresql', 'redis', 'vercel'],
		links: { demo: '', github: '' },
		related: ['monolith-cms', 'kinetic-dashboard'],
		selected: true
	},
	{
		slug: 'kinetic-dashboard',
		category: 'frontend',
		year: '2025',
		title: 'Kinetic Dashboard',
		summary:
			'Real-time analytics console rendering 10k data points per second at a locked 60fps, fully keyboard-navigable.',
		problem:
			'A fintech client needed a monitoring console their support team could read at a glance — live data, no jank, no learning curve.',
		solution: [
			'The result is a real-time dashboard that streams 10k data points per second at a locked 60fps, built to be fully keyboard-navigable and screen-reader friendly.'
		],
		kpis: [
			{ value: '60fps', label: 'Locked frame rate under load' },
			{ value: '10k/s', label: 'Data points rendered live' },
			{ value: '100', label: 'Accessibility score' }
		],
		features: [
			{ value: '01', label: 'WebSocket streaming with virtualized rendering' },
			{ value: '02', label: 'Locked 60fps under constant data load' },
			{ value: '03', label: 'Complete keyboard navigation & screen-reader support' },
			{ value: '04', label: 'Role-based views for support, ops and management' }
		],
		stack: ['react', 'typescript', 'd3', 'websocket', 'tailwind'],
		links: { demo: '', github: '' },
		related: ['studio-archive', 'aurora-commerce'],
		selected: true
	},
	{
		slug: 'monolith-cms',
		category: 'fullstack',
		year: '2024',
		title: 'Monolith CMS',
		summary:
			'Headless content system with versioned editing, GraphQL API and edge rendering — powering 300+ editorial sites.',
		problem:
			'A media group ran 300+ sites on a legacy CMS that required a developer for every article. Publishing was a bottleneck; content teams waited days for simple changes.',
		solution: [
			'Monolith gives editors versioned, collaborative editing with a GraphQL API and edge rendering — so a writer can publish in minutes, globally, without touching code.'
		],
		kpis: [
			{ value: '300+', label: 'Sites powered by one CMS' },
			{ value: 'Minutes', label: 'From draft to global publication' },
			{ value: '0', label: 'Developers needed per article' }
		],
		features: [
			{ value: '01', label: 'Versioned, collaborative editing with full history' },
			{ value: '02', label: 'GraphQL API consumed by 300+ editorial sites' },
			{ value: '03', label: 'Edge rendering for instant global publication' },
			{ value: '04', label: 'Role-based workflows with approval chains' }
		],
		stack: ['nextjs', 'graphql', 'postgresql', 'redis', 'aws'],
		links: { demo: '', github: '' },
		related: ['aurora-commerce', 'edge-cdn-gateway'],
		selected: true
	},
	{
		slug: 'studio-archive',
		category: 'frontend',
		year: '2024',
		title: 'Studio Archive',
		summary:
			'Editorial portfolio for a design studio — kinetic type, scroll-driven narrative and a 100/100 accessibility score.',
		problem:
			'A renowned design studio wanted an archive that felt as crafted as their work — but refused to sacrifice accessibility or performance for flair.',
		solution: [
			"Studio Archive uses kinetic type and scroll-driven narrative to tell the studio's story, while holding a perfect accessibility and performance score."
		],
		kpis: [
			{ value: '100/100', label: 'Performance & accessibility' },
			{ value: '2×', label: 'Average session time vs. previous site' },
			{ value: '0', label: 'Design compromises' }
		],
		features: [
			{ value: '01', label: 'Scroll-driven narrative with kinetic typography' },
			{ value: '02', label: 'Perfect Lighthouse & accessibility scores' },
			{ value: '03', label: 'Image pipeline with responsive sources and LCP optimization' },
			{ value: '04', label: 'CMS-driven so the studio updates it themselves' }
		],
		stack: ['nextjs', 'framer-motion', 'sanity', 'vercel'],
		links: { demo: '', github: '' },
		related: ['kinetic-dashboard', 'event-bus-system']
	},
	{
		slug: 'edge-cdn-gateway',
		category: 'architecture',
		year: '2024',
		title: 'Edge CDN Gateway',
		summary:
			'Multi-region caching layer cutting p95 latency by 68% across 4 continents — zero-downtime migrations included.',
		problem:
			'A SaaS serving customers on four continents was routing every request through a single region — users in Asia waited seconds per API call.',
		solution: [
			'I designed and shipped a multi-region edge gateway with smart caching and origin failover, migrating traffic in phases with zero downtime.'
		],
		kpis: [
			{ value: '−68%', label: 'p95 latency across regions' },
			{ value: '4', label: 'Continents served from the edge' },
			{ value: '0', label: 'Minutes of downtime' }
		],
		features: [
			{ value: '01', label: 'Multi-region edge network with local caching' },
			{ value: '02', label: 'Smart invalidation that never serves stale data' },
			{ value: '03', label: 'Origin failover and health-based routing' },
			{ value: '04', label: 'Phased, zero-downtime migration' }
		],
		stack: ['cloudflare', 'aws', 'terraform', 'grafana', 'go'],
		links: { demo: '', github: '' },
		related: ['event-bus-system', 'monolith-cms'],
		selected: true
	},
	{
		slug: 'event-bus-system',
		category: 'architecture',
		year: '2023',
		title: 'Event Bus System',
		summary:
			'Event-driven backbone processing 2M events/day with at-least-once delivery and full replay capability.',
		problem:
			"A logistics platform's order pipeline was a chain of brittle API calls — one failed step meant lost events and angry customers.",
		solution: [
			'I replaced it with an event-driven backbone: 2M events a day, at-least-once delivery, dead-letter queues and full replay so no event is ever lost.'
		],
		kpis: [
			{ value: '2M', label: 'Events processed daily' },
			{ value: '99.99%', label: 'Delivery success rate' },
			{ value: '0', label: 'Lost events since launch' }
		],
		features: [
			{ value: '01', label: 'At-least-once delivery with idempotent consumers' },
			{ value: '02', label: 'Dead-letter queues and automatic retry policies' },
			{ value: '03', label: 'Full event replay for audit and recovery' },
			{ value: '04', label: 'Observability across every stage of the pipeline' }
		],
		stack: ['kafka', 'nodejs', 'typescript', 'docker', 'grafana'],
		links: { demo: '', github: '' },
		related: ['edge-cdn-gateway', 'aurora-commerce']
	}
];
