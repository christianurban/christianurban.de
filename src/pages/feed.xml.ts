import type { APIRoute } from 'astro';
import { SITE, getAllPosts, postUrl, url } from '../lib/site';

// RSS-Feed aller Beiträge: für Feedreader und Dienste, die neue Inhalte über Feeds finden
const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const posts = await getAllPosts();
  const abs = (path: string) => new URL(path, site).href;
  const items = posts
    .map((post) => {
      const link = abs(postUrl(post));
      const categories = post.data.tags.map((tag) => `<category>${escape(tag)}</category>`).join('');
      return `<item><title>${escape(post.data.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${post.data.date.toUTCString()}</pubDate><description>${escape(post.data.description)}</description>${categories}</item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escape(SITE.title)}</title>
<link>${abs(url('/'))}</link>
<description>${escape(SITE.description)}</description>
<language>de-DE</language>
<atom:link href="${abs(url('/feed.xml'))}" rel="self" type="application/rss+xml" />
${items}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
