import type { Service } from './types';

export const services: Service[] = [
	{
		slug: 'custom-web-applications',
		num: '01',
		title: 'Custom Web Applications',
		tagline:
			'Web platforms engineered around your operations — from database schema to production deployment.',
		blurb:
			'Replace fragmented spreadsheets and manual WhatsApp order tracking with a centralized web application. Built in weekly milestones starting with a 30-minute discovery call.',
		tags: ['Fullstack', 'SaaS', 'Dashboard'],
		intro: [
			'Off-the-shelf software forces your team to bend around rigid workflows. When daily operations rely on copy-pasting between WhatsApp chats and spreadsheets, human error compounds as order volume grows.',
			'I design and build custom web applications tailored to your exact business logic — internal dashboards, client portals, booking systems, and SaaS products — so your team works from one reliable source of truth.',
			'Every engagement begins with a free 30-minute discovery call, never a generic price menu. Together we map your operational bottlenecks, define measurable success criteria, and lock a fixed-scope proposal before writing a single line of code.',
			'The engineering stack is deliberately proven and maintainable (TypeScript, Next.js or SvelteKit, Node.js or Bun, and PostgreSQL with Prisma). You receive 100% repository ownership, clean documentation, and automated checks on critical user flows.'
		],
		features: [
			{
				value: '01',
				label:
					'Workflow mapping & PostgreSQL schema architecture finalized in Week 1 after discovery call'
			},
			{
				value: '02',
				label: 'Role-based authentication & permission control (admin, staff, manager) from day one'
			},
			{
				value: '03',
				label:
					'Operational dashboard with instant filters plus CSV/Excel import-export for smooth adoption'
			},
			{
				value: '04',
				label: 'Payment gateway (Midtrans/Stripe) and automated email/WhatsApp webhook integrations'
			},
			{
				value: '05',
				label: 'End-to-end smoke tests and CI/CD pipeline so releases never break live workflows'
			},
			{
				value: '06',
				label: 'Weekly staging demo check-ins with measurable progress until production handover'
			}
		],
		deliverables: [
			'Architecture Spec & ERD (Week 1)',
			'Weekly Staging Builds (Weeks 2–5)',
			'Production App & Git Repo (Weeks 4–6)',
			'Admin Guide & Video Walkthrough',
			'30-Day Post-Launch Bug Warranty'
		],
		stack: ['typescript', 'nextjs', 'svelte', 'nodejs', 'bun', 'postgresql', 'prisma', 'midtrans'],
		outcomes: [
			{
				value: 'Manual recap -70%',
				label: 'Replaces repetitive spreadsheet & chat entry within the first release cycle'
			},
			{
				value: 'MVP in 4–6 weeks',
				label: 'Focused core workflow shipped to production without multi-month bloat'
			},
			{
				value: 'API response < 200ms',
				label: 'Indexed queries and lean server architecture built for concurrent staff usage'
			},
			{
				value: '100% code ownership',
				label: 'Full repository, database schema, and deployment control handed over cleanly'
			}
		],
		related: ['code-rescue-refactoring', 'performance-cloud-maintenance']
	},
	{
		slug: 'business-websites-landing-pages',
		num: '02',
		title: 'Business Websites & Landing Pages',
		tagline:
			'Fast, conversion-focused websites engineered to turn search and ad traffic into real consultations.',
		blurb:
			'A slow brochure site wastes paid and organic traffic. I build mobile-first business websites and landing pages with sub-2s load times, technical SEO, and CMS control.',
		tags: ['Landing Page', 'Company Profile', 'SEO'],
		intro: [
			'Most business websites look polished on a designer laptop yet lose leads on mobile connections: unclear value propositions, sluggish hero images, and buried contact paths.',
			'I engineer high-converting business websites and campaign landing pages around clear buyer intent — guiding visitors from problem awareness straight to your WhatsApp, inquiry form, or discovery call booking.',
			'We kick off with a focused 20-minute discovery call to clarify your target audience, core offer, and conversion goal. You get a clear wireframe and release timeline before design and build begin.',
			'Under the hood, technical SEO and Answer Engine readiness are built in from day one: semantic HTML, XML sitemaps, OpenGraph metadata, and structured JSON-LD schemas.'
		],
		features: [
			{
				value: '01',
				label:
					'Conversion-oriented page structure with clear above-the-fold offer and low-friction CTAs'
			},
			{
				value: '02',
				label: 'Custom responsive UI verified across 360px mobile viewports up to 1440px+ desktops'
			},
			{
				value: '03',
				label:
					'Lightweight CMS dashboard so your team edits copy, services, and blog posts independently'
			},
			{
				value: '04',
				label:
					'Technical SEO & JSON-LD structured data (Service, Article, FAQPage) ready for Google & AI search'
			},
			{
				value: '05',
				label:
					'Automated WebP media optimization and edge cache headers to keep mobile data usage minimal'
			},
			{
				value: '06',
				label: 'Analytics and CTA click tracking configured so every campaign outcome is measurable'
			}
		],
		deliverables: [
			'Wireframe & Copy Outline (Days 3–5)',
			'Live Website + SSL & Domain (Weeks 2–3)',
			'Google Search Console & Sitemap Setup',
			'CMS Content Management Guide',
			'30-Day Minor Adjustment Support'
		],
		stack: ['svelte', 'nextjs', 'typescript', 'tailwind', 'postgresql', 'cloudflare'],
		outcomes: [
			{
				value: 'Load time < 2s',
				label: 'First meaningful view renders fast on 4G mobile connections to cut bounce rate'
			},
			{
				value: 'Lighthouse 95+',
				label: 'Verified across Performance, Accessibility, Best Practices, and SEO at handover'
			},
			{
				value: '100% index-ready',
				label: 'Dynamic sitemap, canonical tags, and structured schemas live on launch day'
			},
			{
				value: 'Launch in 2–3 weeks',
				label: 'Structured sprint from discovery call to verified production domain'
			}
		],
		related: ['frontend-engineering', 'performance-cloud-maintenance']
	},
	{
		slug: 'web-coding-tutoring-mentoring',
		num: '03',
		title: '1-on-1 Web Coding Tutor & Mentoring',
		tagline:
			'Project-based 1-on-1 web development mentoring tailored exclusively for school and university students.',
		blurb:
			'Hands-on coding guidance for high school, vocational (SMK), and university students: master fundamentals, debug assignments or thesis projects, and ship real portfolio apps.',
		tags: ['Students', '1-on-1 Mentor', 'Project-Based'],
		intro: [
			'Memorizing syntax alone no longer prepares students for real software engineering — and blindly copy-pasting AI prompts leaves critical gaps during technical exams, thesis defenses, or coding interviews.',
			'This 1-on-1 mentoring program is built specifically for school and university students (SMK, undergraduate IT, and self-taught student builders) who want genuine mastery through building and shipping real web projects.',
			'Every learning track starts with a free 20-minute discovery call to assess your current skill level, academic or portfolio goals (coursework, competition, or final-year thesis), and preferred tech stack so we build a personalized syllabus.',
			'Sessions combine live pair programming, structured debugging, and Controlled Vibe Coding — teaching you how to use AI tools responsibly while fully understanding HTTP, Git, database design, and application architecture.'
		],
		features: [
			{
				value: '01',
				label:
					'Personalized syllabus tailored to high school, vocational (SMK), or university student goals'
			},
			{
				value: '02',
				label:
					'Live 60–90 minute 1-on-1 online sessions via screen sharing & hands-on pair programming'
			},
			{
				value: '03',
				label:
					'Core web fundamentals: semantic HTML, responsive Tailwind CSS, TypeScript/JS, and Git workflow'
			},
			{
				value: '04',
				label:
					'Fullstack track: React/Next.js or SvelteKit, REST APIs, authentication, and PostgreSQL/Prisma'
			},
			{
				value: '05',
				label:
					'Guided debugging & architecture review for university coursework, competitions, or thesis apps'
			},
			{
				value: '06',
				label:
					'Controlled AI coding practice: writing clear specs, verifying AI output, and avoiding security bugs'
			}
		],
		deliverables: [
			'Personal Learning Roadmap (Post Discovery Call)',
			'Session Notes & Practice Tasks Every Meeting',
			'GitHub Code Review (< 24h Turnaround)',
			'1+ Live Deployed Student Portfolio Project',
			'Thesis / Technical Demo Rehearsal Session'
		],
		stack: ['typescript', 'react', 'nextjs', 'svelte', 'tailwind', 'nodejs', 'postgresql', 'git'],
		outcomes: [
			{
				value: '1 live app / 4–8 sessions',
				label: 'Students graduate each block with a deployed project and clean GitHub repository'
			},
			{
				value: 'Code review < 24h',
				label: 'Async feedback on commits and pull requests between scheduled live sessions'
			},
			{
				value: 'Independent debugging',
				label: 'Confidently read stack traces, inspect network requests, and fix logic bugs alone'
			},
			{
				value: 'Safe AI workflow',
				label:
					'Use AI coding assistants faster without losing architectural control or fundamentals'
			}
		],
		related: ['custom-web-applications', 'frontend-engineering']
	},
	{
		slug: 'code-rescue-refactoring',
		num: '04',
		title: 'Code Rescue, Audit & Refactoring',
		tagline:
			'Stabilize stalled web apps, legacy codebases, or AI-generated "vibe code" for safe production scale.',
		blurb:
			'Built an MVP fast with AI tools or inherited fragile code that keeps breaking in production? I audit security holes, untangle architecture, and ship clean vertical fixes.',
		tags: ['Code Audit', 'Refactor', 'Security'],
		intro: [
			'AI coding tools and rushed prototypes help teams launch fast — until hardcoded secrets, broken role checks, N+1 database queries, and brittle state grind new feature development to a halt.',
			'Rewriting from scratch is rarely the answer; it wastes months and introduces fresh bugs. Instead, I rescue existing web applications systematically so your product keeps serving users while the codebase heals.',
			'We start with a 30-minute discovery call and read-only repository access to scope the highest-risk failures, followed by a prioritized 5-day diagnostic audit.',
			'Every fix is shipped in testable vertical slices with TypeScript strictness, server-side validation, and automated Playwright smoke tests protecting your critical paths.'
		],
		features: [
			{
				value: '01',
				label:
					'Security & dependency audit covering exposed API keys, broken auth, injection risks, and npm CVEs'
			},
			{
				value: '02',
				label:
					'Architecture cleanup for AI-generated ("vibe coded") or legacy repos with tangled logic'
			},
			{
				value: '03',
				label:
					'Root-cause resolution of production crashes, race conditions, and slow database queries'
			},
			{
				value: '04',
				label:
					'Strict TypeScript contracts and server-side input validation enforced at every API boundary'
			},
			{
				value: '05',
				label:
					'Automated Playwright smoke tests covering login, forms, checkout, and core CRUD flows'
			},
			{
				value: '06',
				label:
					'Clean CI pipeline setup so linting, type checks, and tests pass automatically before deploy'
			}
		],
		deliverables: [
			'Prioritized Audit Report (Day 5)',
			'Documented Refactoring Pull Requests',
			'Critical-Flow Test Suite (Playwright)',
			'Security Hardening Checklist & Handover'
		],
		stack: [
			'typescript',
			'react',
			'nextjs',
			'svelte',
			'nodejs',
			'postgresql',
			'prisma',
			'playwright'
		],
		outcomes: [
			{
				value: 'Audit in 5 business days',
				label: 'Actionable severity-ranked roadmap (Critical / High / Medium) with effort estimates'
			},
			{
				value: '0 exposed secrets',
				label: 'Clean environment boundaries, server validation, and tightened role access rules'
			},
			{
				value: 'Zero feature freeze',
				label: 'Incremental vertical-slice refactoring keeps your live product running smoothly'
			},
			{
				value: '100% green checks',
				label: 'Eliminates accumulated TypeScript errors and guards critical paths with tests'
			}
		],
		related: ['custom-web-applications', 'performance-cloud-maintenance']
	},
	{
		slug: 'frontend-engineering',
		num: '05',
		title: 'Frontend Engineering & Design Systems',
		tagline:
			'Accessible, pixel-accurate interfaces and reusable component libraries built for product teams.',
		blurb:
			'Inconsistent UI slows down releases and frustrates users. I build cohesive design systems, WCAG-compliant components, and smooth 60fps interactions that plug straight into your repo.',
		tags: ['Design System', 'UI/UX', 'Accessibility'],
		intro: [
			'As products evolve, UI drifts — duplicate button styles, inconsistent form errors, and fragile CSS patches slow every sprint and erode user trust.',
			'I engineer frontend architectures and reusable component libraries that bring discipline back to your interface, making every new page faster to build and visibly sharper.',
			'After a 30-minute discovery call with your product or design lead, I audit existing UI patterns and establish shared tokens and component contracts tailored to your team workflow.',
			'Every component ships with complete loading, empty, error, and keyboard-accessible states — zero half-finished screens and zero lock-in to me once handed over.'
		],
		features: [
			{
				value: '01',
				label:
					'UI & design-token audit eliminating duplicate buttons, spacing drift, and inconsistent states'
			},
			{
				value: '02',
				label: 'Reusable component library (forms, tables, modals, nav) with 4-state UI coverage'
			},
			{
				value: '03',
				label: 'Pixel-accurate Figma implementation across mobile, tablet, and desktop breakpoints'
			},
			{
				value: '04',
				label:
					'WCAG accessibility compliance: semantic landmarks, focus management, and high-contrast ratios'
			},
			{
				value: '05',
				label:
					'Client bundle optimization, lazy loading, and SSR hydration tuning for fast interaction'
			},
			{
				value: '06',
				label:
					'Interactive Storybook or internal component docs so teammates adopt patterns on day one'
			}
		],
		deliverables: [
			'UI & Token Audit Spec (Week 1)',
			'Reusable Component Library + Docs',
			'SSR & Bundle Optimization Pass',
			'Accessibility & Cross-Browser Report'
		],
		stack: ['react', 'nextjs', 'svelte', 'typescript', 'tailwind', 'framer-motion', 'storybook'],
		outcomes: [
			{
				value: 'UI delivery +40% faster',
				label: 'Tested building blocks cut implementation time on every subsequent feature sprint'
			},
			{
				value: 'Accessibility 95–100',
				label: 'Full keyboard navigation and semantic markup verified across core user journeys'
			},
			{
				value: '60fps smooth motion',
				label: 'Purposeful transitions with CLS < 0.1 and zero layout jank on mid-tier devices'
			},
			{
				value: 'Seamless team fit',
				label:
					'Clean PRs following your repository conventions so your developers own it effortlessly'
			}
		],
		related: ['business-websites-landing-pages', 'web-coding-tutoring-mentoring']
	},
	{
		slug: 'performance-cloud-maintenance',
		num: '06',
		title: 'Performance, Cloud & Web Care',
		tagline:
			'Core Web Vitals 95+, lean VPS/cloud infrastructure, and proactive maintenance without downtime.',
		blurb:
			'Every second of latency costs conversions and ad efficiency. I pinpoint database, bundle, and server bottlenecks, harden Docker/cloud deployments, and provide ongoing web care.',
		tags: ['Performance', 'Cloud', 'Web Care'],
		intro: [
			'Websites rarely slow down overnight — milliseconds leak gradually through unoptimized images, blocking third-party scripts, unindexed database queries, and oversized cloud instances.',
			'Rather than applying temporary plugins, I measure real-user telemetry (CrUX, LCP, INP, TTFB, query plans) and restructure the critical path so speed becomes permanent.',
			'Every optimization or maintenance engagement begins with a 20-minute discovery call and baseline diagnostic check to prioritize fixes with the highest business impact first.',
			'Beyond one-off speed sprints, my Web Care service keeps your Docker/VPS or cloud stack secure, backed up, monitored 24/7, and updated without distracting your team.'
		],
		features: [
			{
				value: '01',
				label:
					'Full-stack speed audit covering images, fonts, blocking third-party scripts, and DB slow queries'
			},
			{
				value: '02',
				label:
					'Production server setup & hardening with Docker, Nginx reverse proxy, and automated SSL'
			},
			{
				value: '03',
				label:
					'Multi-layer caching strategy using Cloudflare Edge CDN and Redis for high-traffic endpoints'
			},
			{
				value: '04',
				label:
					'24/7 uptime monitoring, alert thresholds, and CI performance budgets to prevent regressions'
			},
			{
				value: '05',
				label:
					'Scheduled Web Care: dependency security patches, disk/memory checks, and minor fixes'
			},
			{
				value: '06',
				label:
					'Concise monthly health report summarizing speed metrics, incidents, and capacity trends'
			}
		],
		deliverables: [
			'Performance & Bottleneck Report (Days 3–5)',
			'Caching & Database Indexing Rollout',
			'Hardened Docker/VPS + 24/7 Monitoring',
			'Recovery Runbook & Monthly Health Summary'
		],
		stack: ['bun', 'postgresql', 'redis', 'docker', 'cloudflare', 'nginx', 'grafana', 'aws'],
		outcomes: [
			{
				value: 'Core Web Vitals 95+',
				label: 'LCP < 2.5s, INP < 200ms, and CLS < 0.1 measured on real user devices'
			},
			{
				value: 'p95 latency -40 to 70%',
				label: 'Typical server response drop after database indexing and caching rollout'
			},
			{
				value: '99.9% uptime target',
				label: 'Automated alerts catch service degradation before customers notice'
			},
			{
				value: 'Verified backups',
				label: 'Scheduled database and media snapshots tested for clean recovery'
			}
		],
		related: ['custom-web-applications', 'code-rescue-refactoring']
	}
];
