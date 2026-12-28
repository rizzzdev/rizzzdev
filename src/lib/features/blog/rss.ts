import type { Post, SiteConfig } from '$lib/data';
import { toIsoDate } from '$lib/data/site';

const escapeXml = (value: string): string =>
	value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Ambil maksimal `limit` artikel untuk tampilan unggulan di beranda.
 */
export function featuredPosts(postsList: Post[], limit = 3): Post[] {
	if (limit <= 0) {
		return [];
	}
	return postsList.slice(0, limit);
}

/**
 * Generate XML RSS 2.0 untuk artikel blog dari koleksi aktif maupun fallback.
 */
export function buildRssFeedXml(
	postsList: Pick<Post, 'title' | 'slug' | 'excerpt' | 'date'>[],
	siteConfig: Pick<SiteConfig, 'domain' | 'name' | 'description'>
): string {
	const base = siteConfig.domain;
	const items = postsList
		.map((postItem) => {
			const isoDate = toIsoDate(postItem.date);
			const pubDate = isoDate ? new Date(`${isoDate}T00:00:00Z`).toUTCString() : '';
			return `    <item>
      <title>${escapeXml(postItem.title)}</title>
      <link>${base}/blog/${postItem.slug}</link>
      <guid isPermaLink="true">${base}/blog/${postItem.slug}</guid>
      <description>${escapeXml(postItem.excerpt)}</description>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ''}
    </item>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteConfig.name)} — Blog</title>
    <link>${base}/blog</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>en</language>
    <atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}
