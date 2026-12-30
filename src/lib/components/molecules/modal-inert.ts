/**
 * Menandai sibling node di luar `overlayElement` sebagai `inert` tanpa menyentuh
 * ancestor pembungkus modal (termasuk wrapper root SvelteKit).
 */
export function inertBackgroundOutside(overlayElement: HTMLElement): () => void {
	const inertedNodes: HTMLElement[] = [];
	let currentNode: HTMLElement | null = overlayElement;

	while (currentNode && currentNode !== document.body && currentNode.parentElement) {
		const parentElement: HTMLElement | null = currentNode.parentElement;
		if (!parentElement) {
			break;
		}
		for (const sibling of Array.from(parentElement.children)) {
			if (sibling !== currentNode && sibling instanceof HTMLElement && !sibling.inert) {
				sibling.inert = true;
				inertedNodes.push(sibling);
			}
		}
		currentNode = parentElement;
	}

	return () => {
		for (const node of inertedNodes) {
			node.inert = false;
		}
	};
}
