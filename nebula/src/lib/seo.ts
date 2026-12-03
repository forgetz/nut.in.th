// SEO helpers: share-image paths and schema.org JSON-LD builders.
import { site, type Lang } from '../i18n/ui';

export const SITE_URL = 'https://nut.in.th';
export const abs = (path: string) => new URL(path, SITE_URL).href;

/** Path of the generated share image for a page key, e.g. ogImage('th/work/hydroflow-rid') */
export const ogImage = (key: string) => `/og/${key}.jpg`;

export const person = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#nut`,
  name: site.owner,
  url: `${SITE_URL}/`,
  jobTitle: 'Developer (AI, automation, DevOps)',
  sameAs: [site.github, site.linkedin].filter(Boolean),
};

export function websiteLd(lang: Lang, description: string) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Nebula',
      alternateName: 'nut.in.th',
      url: `${SITE_URL}/`,
      inLanguage: ['th-TH', 'en-US'],
      description,
      publisher: { '@id': person['@id'] },
    },
    { '@context': 'https://schema.org', ...person, mainEntityOfPage: abs(`/${lang}/`) },
  ];
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function projectLd(o: { name: string; description: string; year: number; path: string; image: string; lang: Lang; client?: string; kind?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: o.name,
    description: o.description,
    dateCreated: String(o.year),
    url: abs(o.path),
    image: abs(o.image),
    inLanguage: o.lang === 'th' ? 'th-TH' : 'en-US',
    genre: o.kind,
    ...(o.client ? { sourceOrganization: { '@type': 'Organization', name: o.client } } : {}),
    creator: { '@id': person['@id'] },
  };
}

export function articleLd(o: { headline: string; description: string; published: Date; path: string; image: string; lang: Lang; tags: string[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: o.headline,
    description: o.description,
    datePublished: o.published.toISOString(),
    dateModified: o.published.toISOString(),
    url: abs(o.path),
    mainEntityOfPage: abs(o.path),
    image: abs(o.image),
    inLanguage: o.lang === 'th' ? 'th-TH' : 'en-US',
    keywords: o.tags.join(', '),
    author: { '@id': person['@id'], '@type': 'Person', name: site.owner, url: `${SITE_URL}/` },
    publisher: { '@id': person['@id'], '@type': 'Person', name: site.owner },
  };
}
