import type { Post } from './types';

export const posts: Post[] = [
	{
		slug: 'core-web-vitals-conversion-rate',
		category: 'performance',
		date: 'Mar 2026',
		title: 'Why Core Web Vitals Still Decide Your Conversion Rate',
		excerpt:
			'Every 100ms of load time you save is real revenue. How I audit, fix and keep performance past 95 — permanently.',
		body: [
			"Google's search ranking treats speed as a ranking factor, but the far bigger story is what speed does to your own funnel. A 100ms improvement in Largest Contentful Paint correlates with measurable lifts in conversion — and for e-commerce, that's often 1–2% of revenue. At scale, that pays for an entire performance program many times over.",
			'## Why speed decides conversion',
			"Slow pages punish you twice. First, they rank lower: Core Web Vitals are part of Google's page experience signals, so a slow site loses visibility it already earned. Second, and more expensive, they convert worse: visitors abandon pages that take more than a couple of seconds to become interactive, and they remember the experience. A user who waits is a user who doubts — and doubt is the enemy of checkout.",
			'The data is consistent across industries. Every 100ms of load time saved lifts conversion by roughly 0.1–1% depending on the vertical, and the effect is strongest exactly where it matters most: mobile traffic, emerging markets and high-latency connections. Speed is not a cosmetic improvement. It is a revenue lever with a measurable slope.',
			'## The three metrics that actually matter',
			'Core Web Vitals are three, and each measures a different kind of pain:',
			'**LCP — Largest Contentful Paint.** How long until the main content (usually a hero image, headline or product shot) renders. This is the "is anything happening?" metric. Target: under 2.5 seconds.',
			'**INP — Interaction to Next Paint.** How quickly the page responds to taps and clicks. This replaced FID and captures the modern reality that apps feel slow when interactions lag. Target: under 200ms.',
			'**CLS — Cumulative Layout Shift.** How much the page jumps around while loading, which makes users mis-tap and lose their place. Target: under 0.1.',
			'Most teams are surprised by what a real audit surfaces: an oversized hero image, a third-party script on the critical path, fonts that block rendering, or a database query that runs on every page view. The metrics are just the symptoms — the fixes are always upstream.',
			'## A process, not a plugin',
			"The fix isn't a plugin or a CDN checkbox. It's a process: measure on real devices, find the three worst offenders, ship fixes in priority order, and enforce budgets in CI so regressions never ship. That's the difference between a one-time patch and speed as a permanent property of your product.",
			'Concretely, a working performance pass looks like this:',
			'1. **Measure on real devices.** Lab scores in Lighthouse are a starting point, but field data from CrUX tells you what actual users experience.',
			'2. **Find the three worst offenders.** Every site has them: a fat image, a blocking script, a slow API. Fix the top three and you fix 80% of the problem.',
			'3. **Ship in priority order.** Largest impact first, smallest effort first — and always with a before/after measurement.',
			'4. **Enforce budgets in CI.** If a new bundle pushes LCP over budget, the build fails. Speed becomes a contract, not a hope.',
			'## The business case',
			"The good news: most teams are three focused sprints away from 90+. The better news: the same work that makes a site fast also makes it cheaper to host and easier to maintain. Faster pages mean fewer server resources, smaller payloads and a codebase that hasn't accumulated performance patches. Speed compounds — the same way slow does.",
			'## FAQ',
			'**Does Google actually use Core Web Vitals as a ranking factor?**',
			'Yes — they are part of the page experience signals used in ranking, alongside mobile-friendliness and safe browsing. Speed also drives conversion directly, which is the larger effect for most businesses.',
			'**How long does a performance audit and fix take?**',
			'Most sites reach 90+ on mobile and desktop within three focused sprints. The audit itself takes a few days; the fixes depend on the offenders found.',
			'**Can I keep all my third-party scripts and still pass?**',
			"Often yes, if they are loaded async or deferred off the critical path. The audit tells you exactly which scripts are costing you seconds — you don't have to guess."
		],
		related: ['hidden-cost-of-technical-debt', 'accessibility-is-a-growth-strategy'],
		faq: [
			{
				q: 'Does Google actually use Core Web Vitals as a ranking factor?',
				a: 'Yes — they are part of the page experience signals used in ranking, alongside mobile-friendliness and safe browsing. Speed also drives conversion directly, which is the larger effect for most businesses.'
			},
			{
				q: 'How long does a performance audit and fix take?',
				a: 'Most sites reach 90+ on mobile and desktop within three focused sprints. The audit itself takes a few days; the fixes depend on the offenders found.'
			},
			{
				q: 'Can I keep all my third-party scripts and still pass?',
				a: 'Often yes, if they are loaded async or deferred off the critical path. The audit tells you exactly which scripts are costing you seconds — you don\u2019t have to guess.'
			}
		]
	},
	{
		slug: 'hidden-cost-of-technical-debt',
		category: 'architecture',
		date: 'Feb 2026',
		title: 'The Hidden Cost of Technical Debt in Growing Startups',
		excerpt:
			'Speed wins in year one, but shortcuts compound. How to refactor without ever stopping the product.',
		body: [
			"Every startup takes shortcuts to ship — that's rational. The trap is treating them as permanent. Debt compounds with interest: every feature built on a fragile foundation takes longer, ships more bugs, and demoralizes the team that maintains it.",
			'## Why shortcuts compound',
			"Technical debt is not a code problem — it's a cash-flow problem. A shortcut saves you a day today and costs you a day, then two days, then a week, every time the code it touched gets extended. The interest is paid in velocity, and the bill always arrives: usually right before a launch, when the team can least afford it.",
			"The compounding is invisible in the moment. No single feature feels slower. But measure the trend — cycle time per feature, bug rate per release, onboarding time for new engineers — and the curve is unmistakable. Teams don't suddenly get worse; they get slower because the foundation they stand on gets more fragile.",
			"There's also a human cost. Engineers who spend their days fighting a brittle codebase burn out, and the people who understand the fragile parts become un-replaceable. That knowledge concentration is itself a risk: one departure can halt an entire roadmap.",
			'## The right time to refactor',
			"The counter-intuitive truth is that the best time to refactor is when things are working, not when they're on fire. Refactoring under deadline pressure produces second-generation debt — you rewrite in a hurry, cut corners you promised yourself you wouldn't, and end up with a new fragile system that looks shinier and costs the same.",
			"When the product is stable, revenue is predictable and the team has slack, that's the window. The goal is not a perfect codebase — that doesn't exist. The goal is to remove the specific fragilities that are charging you the highest interest rate.",
			'## Measure debt like any other metric',
			'A practical approach: allocate a fixed percentage of every cycle to paying down debt, measure it like any other metric, and refactor in vertical slices so the product keeps shipping. Progress, not perfection.',
			'The metrics that matter are simple:',
			'1. **Cycle time** — how long from idea to production. Rising cycle time is the earliest sign of accumulating debt.',
			'2. **Bug rate per release** — defects per deploy. Spikes here mean the foundation is cracking.',
			'3. **Time to first commit for a new engineer** — if onboarding slows down, complexity is winning.',
			'4. **Deploy confidence** — how nervous the team is before shipping. Nervousness is a measurable cost.',
			'None of these require a fancy platform. A spreadsheet works. The point is to make debt visible and to make paying it down a standing item in the roadmap instead of an emergency.',
			'## Refactor in vertical slices',
			'The biggest mistake in refactoring is doing it horizontally: rewrite the database layer, then the API, then the UI — and ship nothing for three months while the team is terrified. Vertical slices flip that. Take one feature — one real user flow — and move it end-to-end onto the new foundation. Ship it. Measure it. Then move the next.',
			'Vertical slices keep the product shipping, keep every change testable, and give the team early proof that the new foundation is better. Momentum beats perfection, and the product never stops.',
			'## FAQ',
			'**How much time should we spend on technical debt?**',
			'A fixed 10–20% of every cycle is a sensible starting point. The number matters less than the consistency — debt paid down regularly never becomes an emergency.',
			'**Should we rewrite the whole system from scratch?**',
			'Almost never. Rewrites discard years of learned behavior and bug fixes. Refactoring in vertical slices delivers the same result with far less risk.',
			'**How do we know refactoring worked?**',
			'Measure the four metrics above before and after. If cycle time drops, bug rates fall and deploys feel safe again, the refactor paid for itself.'
		],
		related: ['core-web-vitals-conversion-rate', 'accessibility-is-a-growth-strategy'],
		faq: [
			{
				q: 'How much time should we spend on technical debt?',
				a: 'A fixed 10\u201320% of every cycle is a sensible starting point. The number matters less than the consistency \u2014 debt paid down regularly never becomes an emergency.'
			},
			{
				q: 'Should we rewrite the whole system from scratch?',
				a: 'Almost never. Rewrites discard years of learned behavior and bug fixes. Refactoring in vertical slices delivers the same result with far less risk.'
			},
			{
				q: 'How do we know refactoring worked?',
				a: 'Measure cycle time, bug rate, onboarding time and deploy confidence before and after. If cycle time drops and deploys feel safe again, the refactor paid for itself.'
			}
		]
	},
	{
		slug: 'accessibility-is-a-growth-strategy',
		category: 'frontend',
		date: 'Jan 2026',
		title: "Accessibility Isn't a Checklist — It's a Growth Strategy",
		excerpt:
			'An accessible interface is a better interface for everyone: WCAG AAA, bigger markets and higher conversion.',
		body: [
			'Accessibility is usually framed as compliance — a list of checkboxes to satisfy before launch. That framing misses the point: the techniques that make a site accessible — clear hierarchy, generous targets, high contrast, keyboard support — are the same techniques that make a site feel premium to everyone.',
			'## Accessibility is a business decision',
			'The business case is straightforward. Billions of people have a disability or use assistive technology; accessible sites capture markets competitors ignore. And every accessibility improvement tends to lift SEO and conversion for all users.',
			'Consider the overlap: the semantic HTML that screen readers rely on is the same markup search engines parse. The clear heading structure that helps a keyboard user navigate is the same hierarchy that helps Google understand your page. The descriptive link text that helps a screen reader user decide is the same anchor text that improves internal linking. Accessibility and SEO are not separate work streams — they are the same work, measured differently.',
			'## The same techniques that make a site premium',
			"This is the reframe that changes how teams work. High contrast is not a concession — it's what makes a design feel sharp and confident. Generous tap targets are not a compromise — they're what make an interface feel effortless. Focus states are not an afterthought — they're what makes a product feel engineered, not thrown together.",
			'The most expensive-looking sites are usually the most accessible ones, because accessibility forces discipline: real hierarchy, restrained color, consistent spacing, predictable behavior. That discipline is exactly what separates a designed product from a decorated page.',
			'## Where to start',
			"Start small: semantic HTML, real labels, visible focus, contrast that passes AAA. It's cheaper than you think, and it compounds. A practical first pass takes a few days and removes the most common barriers:",
			'1. **Semantic HTML.** Use the element that means what it does — button for buttons, nav for navigation, headings in order. Free win, biggest impact.',
			'2. **Real labels.** Every form field needs a label that screen readers announce. Placeholders are not labels.',
			'3. **Visible focus.** Never remove the focus outline without replacing it with something clearly visible.',
			'4. **Contrast that passes AAA.** Text on background should hit the strictest contrast ratio — it makes everything sharper.',
			'5. **Keyboard coverage.** Every feature must be reachable and operable without a mouse. If it works with a keyboard, it works with a screen reader, a switch device and a TV remote.',
			'## Accessibility and SEO',
			'The lift is measurable: accessible sites tend to rank better, convert better and serve a larger audience with the same traffic spend. And the risk of ignoring it is growing — accessibility lawsuits are rising, and the penalties are real.',
			"Start with the five points above and measure: time on page, conversion, and the share of visitors using assistive technology. What you'll find is that the same changes that help the 15% of users with a disability also lift the experience for everyone else. That's not compliance. That's a growth strategy.",
			'## FAQ',
			'**Is WCAG AAA realistic for a normal website?**',
			'Yes for most content sites. AAA demands strict contrast and clear structure — both achievable with a deliberate design system. The discipline pays for itself in polish.',
			'**Does accessibility really affect SEO rankings?**',
			'Semantic HTML, heading structure and descriptive links are shared by both disciplines. Accessible pages tend to be better structured pages, and Google rewards structure.',
			'**How long does an accessibility pass take?**',
			'A first pass on a typical site takes a few days and removes the most common barriers. Ongoing enforcement in code review keeps it from regressing.'
		],
		related: ['core-web-vitals-conversion-rate', 'hidden-cost-of-technical-debt'],
		faq: [
			{
				q: 'Is WCAG AAA realistic for a normal website?',
				a: 'Yes for most content sites. AAA demands strict contrast and clear structure \u2014 both achievable with a deliberate design system. The discipline pays for itself in polish.'
			},
			{
				q: 'Does accessibility really affect SEO rankings?',
				a: 'Semantic HTML, heading structure and descriptive links are shared by both disciplines. Accessible pages tend to be better structured pages, and Google rewards structure.'
			},
			{
				q: 'How long does an accessibility pass take?',
				a: 'A first pass on a typical site takes a few days and removes the most common barriers. Ongoing enforcement in code review keeps it from regressing.'
			}
		]
	}
];
