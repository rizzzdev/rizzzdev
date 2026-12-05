import { site, toIsoDate, posts } from '$lib/data';

export const prerender = true;

const escapeXml = (value: string) =>
	value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET(): Response {
	const base = site.domain;
	const items = posts
		.map((post) => {
			const iso = toIsoDate(post.date);
			const pubDate = iso ? new Date(`${iso}T00:00:00Z`).toUTCString() : '';
			return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${base}/blog/${post.slug}</link>
      <guid isPermaLink="true">${base}/blog/${post.slug}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ''}
    </item>`;
		})
		.join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)} — Blog</title>
    <link>${base}/blog</link>
    <description>${escapeXml(site.description)}</description>
    <language>en</language>
    <atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
	return new Response(body, {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
}
