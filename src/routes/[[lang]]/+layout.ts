import { redirect } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';
import {
	setLang,
	hydrateFromApi,
	hydrateMasterFromApi,
	type Lang
} from '$lib/features/cms';

export const load: LayoutLoad = async ({ data, params, url, setHeaders }) => {
	const { lang: prefix } = params;
	if (prefix && prefix !== 'id') {
		// Canonical English URLs live at the root — /en/... and any other
		// unknown prefix redirect permanently to the root path.
		redirect(308, url.pathname.replace(`/${prefix}`, '') || '/');
	}
	const currentLanguage: Lang = prefix === 'id' ? 'id' : 'en';

	// The URL is the source of truth for the language — swap the content store
	// before rendering so SSR output matches the requested language.
	setLang(currentLanguage);

	if (data.masterData) {
		hydrateMasterFromApi(data.masterData);
	}
	if (data.collections) {
		hydrateFromApi(currentLanguage, data.collections);
	}

	// HTML hasil SSR boleh di-cache sebentar (shared cache) — konten segar
	// maksimal ~1 menit, beban server ditekan tanpa merusak SEO.
	setHeaders({ 'cache-control': 's-maxage=60, stale-while-revalidate=300' });

	return { lang: currentLanguage };
};
