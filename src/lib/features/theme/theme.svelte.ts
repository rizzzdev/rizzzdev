export type Theme = 'dark' | 'light';

export const isTheme = (value: string | null | undefined): value is Theme =>
	value === 'dark' || value === 'light';

const systemPref = (): Theme =>
	typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
		? 'dark'
		: 'light';

const storedPref = (): Theme | null => {
	if (typeof window === 'undefined') return null;
	try {
		const storedValue = localStorage.getItem('theme');
		return isTheme(storedValue) ? storedValue : null;
	} catch {
		return null;
	}
};

/**
 * Reactive theme state — mutate the `value` property only.
 * On the client, the anti-FOUC head script has already set data-theme before
 * this module evaluates, so prefer the DOM attribute to avoid an icon flash.
 */
const domTheme = (): Theme | null => {
	if (typeof document === 'undefined') return null;
	const applied = document.documentElement.getAttribute('data-theme');
	return isTheme(applied) ? applied : null;
};

export const themeStore = $state<{ value: Theme }>({
	value: domTheme() ?? storedPref() ?? systemPref()
});

/** Terapkan tema ke atribut `data-theme` <html> (tanpa persistensi). */
function applyThemeDom(next: Theme) {
	document.documentElement.setAttribute('data-theme', next);
}

/** Sync the in-memory value with whatever the anti-FOUC head script already applied. */
export function initTheme() {
	themeStore.value = domTheme() ?? systemPref();
}

/** Apply + persist the theme (user toggle only). */
export function setTheme(next: Theme) {
	themeStore.value = next;
	applyThemeDom(next);
	try {
		localStorage.setItem('theme', next);
	} catch {
		// storage unavailable — keep session-only theme
	}
	// smooth color transition
	document.documentElement.classList.add('theme-switching');
	window.setTimeout(() => document.documentElement.classList.remove('theme-switching'), 400);
}

export function toggleTheme() {
	setTheme(themeStore.value === 'dark' ? 'light' : 'dark');
}

/** Follow system preference changes unless the user picked a theme manually. */
export function watchSystemTheme() {
	const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
	const onChange = (mediaQueryEvent: MediaQueryListEvent) => {
		try {
			if (!localStorage.getItem('theme')) {
				themeStore.value = mediaQueryEvent.matches ? 'dark' : 'light';
				applyThemeDom(themeStore.value);
			}
		} catch {
			// ignore
		}
	};
	darkModeQuery.addEventListener('change', onChange);
	return () => darkModeQuery.removeEventListener('change', onChange);
}
