import type { Service } from './types';

export const services: Service[] = [
	{
		slug: 'custom-web-applications',
		num: '01',
		title: 'Custom Web Applications',
		tagline: 'Web platforms engineered around your operations — from database to edge deployment.',
		blurb:
			'Web platforms engineered around your operations — from database to edge deployment. SaaS products, marketplaces and internal tools that cut manual work and unlock new revenue.',
		tags: ['Fullstack', 'SaaS', 'E-commerce'],
		intro: [
			'Off-the-shelf software is a compromise. It forces your team to adapt to the tool instead of the other way around. Custom web applications are built around your exact workflows — removing the manual work, the workarounds and the spreadsheets that quietly slow your business down.',
			'I take products from blank page to production: architecture, build, tests and deployment — then hand over a system your team actually owns.',
			'When should you build custom? When your team depends on spreadsheets, email ping-pong, or a tool you have outgrown. A custom web application replaces those brittle processes with one system that fits the way you actually work — not the way a software vendor assumes you work.',
			'Every engagement starts with a discovery call, not a quote. I map your current process, find the bottlenecks worth automating, and propose a solution with clear scope and price. You can work fixed-scope for a defined deliverable or as a team extension for ongoing product development — either way, you own the code and the deployment.',
			'The stack is deliberately boring and proven: Next.js and React on the frontend, Node.js on the backend, PostgreSQL for data. That means your team can hire for these skills anywhere in the world, the ecosystem is enormous, and you are never locked into a proprietary platform that raises prices later.',
			'Custom web application development is an investment, not an expense. When a manual process costs your team hours every week, the ROI of automating it is usually measured in weeks — not years. That is the lens I use on every project: what friction does this remove, and how quickly does it pay for itself?',
			'Most of my clients are operators, not developers — founders, operations leads, and managers who know exactly what their business needs but do not want to manage a software team. I speak plain language, show working software every week, and translate technical decisions into business terms. You never need to read code to know what you are paying for.',
			'A web application is a long-term asset, so it is built to last: automated tests that run on every change, dependency updates handled as routine maintenance, and security hardening as standard — not as an add-on. When you hand it to your own team later, the documentation and clean architecture mean they can extend it without a full rewrite.'
		],
		features: [
			{
				value: '01',
				label:
					'Fullstack build — Next.js/React frontend, Node.js backend, PostgreSQL or your existing database'
			},
			{ value: '02', label: 'Authentication, roles and permissions baked in from day one' },
			{ value: '03', label: 'Integrations with Stripe, ERP, CRM, Slack or any internal API' },
			{ value: '04', label: 'Admin dashboards your team will actually use, not just tolerate' },
			{ value: '05', label: 'Automated tests and CI/CD, so releases never break production' },
			{ value: '06', label: 'Clear documentation and knowledge transfer — no black boxes' },
			{ value: '07', label: 'Multi-tenant and white-label architecture for SaaS products' },
			{
				value: '08',
				label: 'Data migrations from legacy systems and spreadsheets, without downtime'
			}
		],
		deliverables: [
			'Design & architecture',
			'Working MVP in 4–8 weeks',
			'Source code + deployment',
			'3 months of post-launch support',
			'Training & handover sessions',
			'SLA & ongoing support options'
		],
		stack: ['nextjs', 'react', 'typescript', 'nodejs', 'postgresql', 'prisma', 'aws'],
		outcomes: [
			{ value: 'Less manual work', label: 'Replaces spreadsheets & copy-paste with automation' },
			{
				value: 'Faster internal processes',
				label: 'SLA dashboards and approval flows built for speed'
			},
			{ value: 'Built for scale', label: 'Architecture that grows with revenue, not against it' },
			{ value: 'Paid for itself', label: 'Automation ROI visible within the first quarter' }
		],
		related: ['frontend-engineering', 'performance-architecture']
	},
	{
		slug: 'frontend-engineering',
		num: '02',
		title: 'Frontend Engineering',
		tagline: 'Interfaces that remove friction between your users and what they came to do.',
		blurb:
			'Slow, confusing interfaces quietly cost you conversions every day. I build frontends that remove that friction — design systems and component libraries that turn first-time visitors into repeat customers.',
		tags: ['react', 'Design Systems', 'Motion'],
		intro: [
			'The frontend is where your product meets your customer. A slow or confusing interface quietly costs you conversions every single day — most teams never notice until they measure.',
			'I engineer frontends that remove that friction: interfaces that load fast, feel effortless and work for everyone — keyboard users, screen readers, slow connections and impatient visitors alike.',
			'The data is unambiguous. Studies consistently show that conversion rates drop sharply as page load time climbs — a single second of delay can cost double-digit percentages of mobile conversions. Performance is not a nice-to-have; it is a revenue lever, and it is measured in the same currency as your sales.',
			'Beyond speed, consistency matters. As a product grows, interfaces drift: buttons that look the same but behave differently, spacing that changes page to page. I build design systems and component libraries so your product stays coherent at scale — new features ship faster because the building blocks already exist and are tested.',
			'Accessibility is a market, not a checkbox. Making your interface usable for people with disabilities expands your audience and reduces legal risk, and the same work — semantic markup, clear focus states, sensible contrast — also improves your search rankings and your usability for everyone.',
			'Frontend engineering also means being visible. Semantic markup, structured data and fast rendering are the technical foundation of organic traffic. I wire analytics into every meaningful interaction, so you know which parts of your product work and which ones silently lose visitors.',
			'Motion matters more than most teams admit. A well-timed transition guides attention; a gratuitous one annoys. I use motion to communicate state — what changed, where to look next, that an action succeeded — without ever making the interface feel heavy. The result is a product that feels premium, not just functional.',
			'I also work well alongside existing teams. If you have developers, I slot into your process — your repository, your code review flow, your design tokens — and level up the frontend without a rewrite or a turf war. The goal is code your own team is comfortable owning after I leave, not a dependency on me.'
		],
		features: [
			{ value: '01', label: 'Performance budgets enforced in CI — Core Web Vitals stay green' },
			{
				value: '02',
				label: 'Design systems and component libraries your team can extend without breaking'
			},
			{ value: '03', label: 'Motion and micro-interactions that guide, never annoy' },
			{ value: '04', label: 'Accessibility to WCAG AAA — bigger market, zero lawsuits' },
			{ value: '05', label: 'Semantic markup and metadata engineered for search engines' },
			{ value: '06', label: 'Analytics wiring so every interaction is measurable' },
			{ value: '07', label: 'A/B testing and experimentation infrastructure' },
			{ value: '08', label: 'Server-side rendering and edge caching for SEO-critical pages' }
		],
		deliverables: [
			'Design-system audit',
			'Component library + docs',
			'Interaction polish',
			'A11y & SEO pass',
			'Interaction spec & prototype',
			'Performance budget enforced in CI'
		],
		stack: ['react', 'nextjs', 'typescript', 'tailwind', 'framer-motion', 'storybook'],
		outcomes: [
			{ value: 'Faster load times', label: 'Core Web Vitals past 95 on desktop & mobile' },
			{ value: 'Higher engagement', label: 'Interfaces that turn visitors into repeat users' },
			{ value: 'Lower maintenance', label: 'A component library your team loves to extend' },
			{
				value: 'Faster time-to-market',
				label: 'Reusable components cut build time for every new page'
			}
		],
		related: ['custom-web-applications', 'performance-architecture']
	},
	{
		slug: 'performance-architecture',
		num: '03',
		title: 'Performance & Architecture',
		tagline: 'Audits, rewrites and cloud infrastructure that push Core Web Vitals past 95.',
		blurb:
			"Audits, rewrites and cloud infrastructure that push Core Web Vitals past 95. Faster pages mean higher conversion — let's measure, then improve.",
		tags: ['Audit', 'Refactor', 'Cloud'],
		intro: [
			'As websites grow, they slow down — and every second of latency costs you conversions. Most performance fixes are temporary patches; I restructure so speed becomes a permanent property of your system.',
			'From database queries to CDN configuration, I find where your milliseconds are leaking and stop them.',
			'Performance degradation is rarely one big mistake — it is hundreds of small ones accumulating over time. A new image library here, a heavier dependency there, a query that worked at 10,000 rows and crawls at 10 million. By the time anyone notices, the product has quietly lost both speed and the conversions that came with it.',
			'The approach is audit-first. I measure on real devices, not just lab environments: Core Web Vitals, page weight, time-to-first-byte, database latency, third-party script impact. The result is a prioritized roadmap — every item ordered by impact per hour of work, so you see wins fast and understand exactly what you are paying for.',
			'Architecture work goes deeper than the frontend. Edge caching and CDN strategy, database index tuning, background job queues that keep the UI responsive, and cloud configuration that stops you paying for idle capacity. These changes compound: each one makes the next one cheaper to ship.',
			'Speed must stay fixed after I leave. I set up monitoring and observability so regressions are caught the moment they appear, and I document the performance budget in CI so your team enforces it automatically. That is the difference between a one-time tune-up and a permanent property of your product.',
			'Performance is a business metric, not a technical one. A faster site means more conversions, lower bounce rates, better ad quality scores, and stronger organic rankings — Google uses Core Web Vitals as a ranking signal. When I present the roadmap, every item is tied to a measurable business outcome, so you are not optimizing for a score but for results.',
			'Timelines are honest and fast: a full audit with prioritized fixes typically completes in days, targeted optimizations in weeks, and deeper rewrites in a month or two — always without stopping your product. You see the numbers move as we go, which is how we both know the work is working.'
		],
		features: [
			{ value: '01', label: 'Lighthouse & PageSpeed audits with a prioritized fix roadmap' },
			{ value: '02', label: 'Edge caching and CDN strategy that scales globally' },
			{ value: '03', label: 'Database query optimization and index tuning' },
			{ value: '04', label: 'Architecture reviews and refactors — without stopping the product' },
			{ value: '05', label: 'Monitoring and observability so regressions are caught instantly' },
			{ value: '06', label: 'Zero-downtime migrations between platforms and regions' },
			{ value: '07', label: 'Third-party script auditing — the silent killers of page speed' },
			{ value: '08', label: 'Cloud cost optimization — sized to real traffic, not guesswork' }
		],
		deliverables: [
			'Audit report',
			'Priority roadmap',
			'Implemented optimizations',
			'Monitoring setup',
			'Load-testing report',
			'Runbooks & on-call documentation'
		],
		stack: ['aws', 'vercel', 'cloudflare', 'docker', 'grafana', 'postgresql'],
		outcomes: [
			{ value: 'p95 latency down 50–70%', label: 'Typical result after a full pass' },
			{ value: 'Core Web Vitals 95+', label: 'Measured on real devices, not just lab' },
			{ value: 'Calmer nights', label: 'Infrastructure that stops waking you up' },
			{ value: 'Lower cloud bill', label: 'Infrastructure sized to real traffic, not guesswork' }
		],
		related: ['custom-web-applications', 'frontend-engineering']
	}
];
