import { yearsSinceStart } from './site-shared';
import type { PageCopy } from './types';

export const copy: PageCopy = {
	heroBadge: 'Available for projects',
	heroTitle: 'Building ~Problem-Solving~ Websites.',
	heroSubtitle:
		'Eliminating technical friction with custom web architecture designed to solve operational bottlenecks and scale your business effortlessly.',
	heroCtaWork: 'See problems solved',
	heroCtaProject: 'Describe your problem',
	eyebrowAbout: '01 — About',
	titleAbout: 'Code as ~solutions~.',
	eyebrowToolchain: 'Toolchain',
	titleStack: 'The stack I ~trust~.',
	eyebrowServices: '02 — Services',
	titleServices: 'Web solutions that ~remove friction~.',
	eyebrowWork: '03 — Selected Work',
	titleWork: 'Problems, ~solved~.',
	eyebrowBlog: '04 — Blog',
	titleBlog: 'Notes on ~solving problems~.',
	eyebrowContact: '05 — Contact',
	titleContact: "Got a problem? ~Let's solve it.~",
	aboutPhilosophy:
		'Every feature earns its keep — ~structure first, ornament last~, built for real problems.',
	aboutIntro:
		"Hi, I'm rizzz.dev — a web developer who builds custom applications that start with your business problem and end with a measurable result.",
	aboutBody: `For ${yearsSinceStart()} years I've built custom websites and web applications that solve real problems. Each project is measured by the friction it removes and the outcomes it delivers.`,
	eyebrowHowWork: 'Process',
	titleHowWork: 'How I ~work~.',
	howWorkSteps: [
		{
			num: '01',
			title: 'Discover',
			text: 'We map the real bottleneck — the friction costing you time, money or users.'
		},
		{
			num: '02',
			title: 'Build',
			text: 'I ship a focused solution with the stack that fits the problem, not the other way around.'
		},
		{
			num: '03',
			title: 'Measure',
			text: 'Every launch is measured against the KPI it set out to move.'
		}
	],
	contactIntro: "Facing a bottleneck or planning to scale? ~Let's talk.~",
	contactIntroBody:
		"Describe the problem you're trying to solve — I'll reply within 24 hours with a clear path forward.",
	detailCtaTitle: "Facing the same problem? ~Let's fix it.~",
	detailCtaText:
		"Tell me what you're trying to solve — I'll reply within 24 hours with a clear path forward.",
	servicesIndexEyebrow: 'Services',
	servicesIndexHeading: 'Web solutions that',
	servicesIndexEmphasis: 'remove friction',
	servicesIndexTagline:
		"Every service starts with your problem — explore what's included, the stack and the outcomes you can expect.",
	servicesIndexGroupTitle: 'Services',
	workIndexEyebrow: 'Selected Work',
	workIndexHeading: 'Problems,',
	workIndexEmphasis: 'solved',
	workIndexTagline:
		'Every project starts as a business problem and ends as a measurable result — open any card for the full story.',
	workIndexGroupTitle: 'Selected work',
	blogIndexEyebrow: 'Blog',
	blogIndexHeading: 'Notes on',
	blogIndexEmphasis: 'solving problems',
	blogIndexTagline:
		'Web development that solves business problems — performance, architecture and the craft behind it.',
	blogIndexGroupTitle: 'Articles'
};
