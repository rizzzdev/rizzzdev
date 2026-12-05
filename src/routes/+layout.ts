// SSR per request (adapter-node): konten diambil dari API CMS saat load,
// fallback ke data bundle bila API tidak tersedia. sitemap.xml & feed.xml
// tetap prerender (eksplisit di masing-masing +server.ts).
export const prerender = false;
