import type { APIRoute } from 'astro';
import { SECTIONS, SECTION_KEYS, SITE, getPosts, postUrl, url } from '../lib/site';

// llms.txt (https://llmstxt.org): kompakte Übersicht der Seite für KI-Assistenten und -Suchdienste
export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const sections = await Promise.all(
    SECTION_KEYS.map(async (key) => {
      const posts = await getPosts(key);
      const lines = posts.map((post) => `- [${post.data.title}](${abs(postUrl(post))}): ${post.data.description}`);
      return `## ${SECTIONS[key].label}\n\n${SECTIONS[key].description}\n\n${lines.join('\n')}`;
    }),
  );
  const text = `# ${SITE.title}

> ${SITE.description} Persönliche Seite von ${SITE.title}, ${SITE.jobTitle} bei der ${SITE.employer.name} in ${SITE.employer.location}. Alle Texte auf Deutsch, Inhalte unter CC BY 4.0.

Schwerpunkte: KI-gestützte Softwareentwicklung (Claude Code, GitHub Copilot, Spec-Driven Development mit OpenSpec), GitHub und DevOps, Security, Microsoft Dynamics 365 Business Central sowie Smart Home mit Home Assistant.

${sections.join('\n\n')}

## Weitere Seiten

- [Startseite](${abs(url('/'))}): Über ${SITE.title}, neueste Beiträge und Projekte
- [Now](${abs(url('/now/'))}): Woran ${SITE.title} gerade arbeitet
- [RSS-Feed](${abs(url('/feed.xml'))}): Alle Beiträge als Feed
- [GitHub](${SITE.github})
- [LinkedIn](${SITE.linkedin})
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
