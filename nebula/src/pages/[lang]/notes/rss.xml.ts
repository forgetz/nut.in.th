// RSS feed of published notes per language: /th/notes/rss.xml and /en/notes/rss.xml
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { langs, useT, type Lang } from '../../../i18n/ui';
import { getNotes } from '../../../lib/content';

export async function getStaticPaths() {
  const paths = [];
  for (const lang of langs) if ((await getNotes(lang)).length) paths.push({ params: { lang } });
  return paths;
}

export const GET: APIRoute = async ({ params, site }) => {
  const lang = params.lang as Lang;
  const t = useT(lang);
  const notes = await getNotes(lang);
  return rss({
    title: `Nebula · ${t('notes.title')}`,
    description: t('notes.lead'),
    site: site!,
    items: notes.map((n) => ({
      title: n.data.title,
      description: n.data.summary,
      pubDate: n.data.date,
      link: `/${lang}/notes/${n.slug}/`,
      categories: n.data.tags,
    })),
    customData: `<language>${lang === 'th' ? 'th-TH' : 'en-US'}</language>`,
  });
};
