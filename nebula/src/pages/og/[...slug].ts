// Social share images for every page: /og/<lang>/<page>.jpg (1200×630), rendered at build time.
import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOg, type OgInput } from '../../lib/og';
import { langs, useT, type Lang } from '../../i18n/ui';
import { getProjects, getNotes, getLegal } from '../../lib/content';
import { studio } from '../../data/nebula-studio';

// Project covers are stored as src/assets/work/<slug>.(jpg|png)
const workDir = path.join(process.cwd(), 'src/assets/work');
const coverFor = (slug: string) => {
  const f = fs.readdirSync(workDir).find((n) => path.parse(n).name === slug);
  return f ? `src/assets/work/${f}` : undefined;
};

export const getStaticPaths: GetStaticPaths = async () => {
  const paths: { params: { slug: string }; props: OgInput }[] = [];
  const add = (slug: string, props: OgInput) => paths.push({ params: { slug: `${slug}.jpg` }, props });

  for (const lang of langs as Lang[]) {
    const t = useT(lang);
    const site = 'nut.in.th';
    add(`${lang}/home`, { title: t('hero.title'), subtitle: t('hero.lead'), kicker: site, background: 'src/assets/hero/h2-galaxy.jpg', bgPosition: 'right' });
    add(`${lang}/work`, { title: t('work.allTitle'), subtitle: t('work.allLead'), kicker: `${t('nav.work')} · ${site}`, background: 'src/assets/space/blackhole.jpg', bgPosition: 'right' });
    add(`${lang}/gallery`, { title: t('gallery.title'), subtitle: t('gallery.lead'), kicker: `${t('nav.gallery')} · ${site}`, background: 'src/assets/space/cluster.jpg', bgPosition: 'right' });
    add(`${lang}/sites`, { title: t('sites.title'), subtitle: t('sites.lead'), kicker: `${t('nav.sites')} · ${site}`, background: 'src/assets/space/saturn.jpg', bgPosition: 'right' });
    add(`${lang}/notes`, { title: t('notes.title'), subtitle: t('notes.lead'), kicker: `${t('nav.notes')} · ${site}`, background: 'src/assets/space/comet.jpg', bgPosition: 'right' });
    for (const doc of ['privacy', 'terms'] as const) {
      const e = await getLegal(lang, doc);
      add(`${lang}/${doc}`, { title: e.data.title, subtitle: e.data.summary, kicker: site, background: 'src/assets/space/earth.jpg', bgPosition: 'bottom' });
    }
    for (const p of await getProjects(lang)) {
      add(`${lang}/work/${p.slug}`, {
        title: p.data.title,
        subtitle: [p.data.kind, String(p.data.year), p.data.role].filter(Boolean).join(' · '),
        kicker: `${t('nav.work')} · ${site}`,
        background: 'src/assets/space/blackhole.jpg',
        side: coverFor(p.slug),
      });
    }
    for (const n of await getNotes(lang)) {
      add(`${lang}/notes/${n.slug}`, {
        title: n.data.title,
        subtitle: n.data.summary,
        kicker: `${t('nav.notes')} · ${site}`,
        background: 'src/assets/space/comet.jpg',
        bgPosition: 'right',
      });
    }
  }
  add('nebula-studio', {
    title: studio.name,
    subtitle: 'Prepare YouTube Shorts and publish them to your own channel',
    kicker: studio.tagline,
    background: 'src/assets/space/galaxy.jpg',
    bgPosition: 'right',
    brand: 'studio',
  });
  return paths;
};

export const GET: APIRoute = async ({ props }) => {
  const jpg = await renderOg(props as OgInput);
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
