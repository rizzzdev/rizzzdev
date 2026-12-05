/**
 * Reveal-on-scroll, centralized. Call `initReveal()` once from the root
 * layout (client-side only). Any element with the `data-reveal` attribute is
 * picked up — an optional `data-reveal-delay="120"` attribute staggers its
 * transition:
 *
 *   <h1 data-reveal data-reveal-delay={120}>…</h1>
 *
 * The attribute is rendered during SSR so the initial hidden state exists
 * before paint. Reduced-motion and no-IntersectionObserver fallbacks live in
 * app.css / app.html noscript.
 */
export function initReveal(): () => void {
	if (typeof window === 'undefined') return () => {};

	const revealed = new WeakSet<HTMLElement>();
	let observer: IntersectionObserver | null = null;

	const revealElement = (element: HTMLElement) => {
		const delay = Number(element.dataset.revealDelay || 0);
		if (delay > 0) element.style.transitionDelay = `${delay}ms`;
		element.classList.add('revealed');
		revealed.add(element);
	};

	const scan = () => {
		const elements = document.querySelectorAll<HTMLElement>('[data-reveal]');
		for (const element of elements) {
			if (revealed.has(element)) continue;
			if (observer) observer.observe(element);
			else revealElement(element);
		}
	};

	if (!('IntersectionObserver' in window)) {
		scan();
		return () => {};
	}

	observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					revealElement(entry.target as HTMLElement);
					observer?.unobserve(entry.target);
				}
			}
		},
		{ threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
	);

	scan();

	// Re-scan when client-side navigation mounts new content.
	const mutationObserver = new MutationObserver(scan);
	mutationObserver.observe(document.body, { childList: true, subtree: true });

	return () => {
		observer?.disconnect();
		mutationObserver.disconnect();
	};
}
