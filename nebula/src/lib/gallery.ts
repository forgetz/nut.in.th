// Gallery: every image in nebula/gallery/ becomes an entry at build time.
// Optional caption files next to an image: <name>.txt (English / default) and <name>.th.txt (Thai).
// First line = title, remaining lines = description.
// Optional video: <name>.mp4 next to the image. The image is the poster; the video plays in the viewer.
import fs from 'node:fs';
import path from 'node:path';
import type { Lang } from '../i18n/ui';

const files = import.meta.glob<{ default: ImageMetadata }>('/gallery/*.{png,jpg,jpeg,webp,avif,PNG,JPG,JPEG,WEBP}', {
  eager: true,
});
const videos = import.meta.glob<string>('/gallery/*.mp4', { eager: true, query: '?url', import: 'default' });

export interface GalleryItem {
  id: string;
  image: ImageMetadata;
  title: string;
  description: string;
  date: Date;
  video?: string;
}

function readCaption(base: string, lang: Lang) {
  const candidates = lang === 'th' ? [`${base}.th.txt`, `${base}.txt`] : [`${base}.txt`, `${base}.en.txt`];
  for (const file of candidates) {
    if (fs.existsSync(file)) {
      const [title = '', ...rest] = fs.readFileSync(file, 'utf8').replace(/\r/g, '').split('\n');
      return { title: title.trim(), description: rest.join('\n').trim() };
    }
  }
  return null;
}

const dayOf = (d: Date) => Math.floor(d.getTime() / 86_400_000);

// Optional gallery/order.txt: one file name (without extension) per line. Listed items come first, in that
// order; everything else follows, newest first. Lines starting with # are ignored.
function readOrder(): string[] {
  try {
    return fs
      .readFileSync(path.resolve(process.cwd(), 'gallery/order.txt'), 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim().toLowerCase())
      .filter((l) => l && !l.startsWith('#'));
  } catch {
    return [];
  }
}

export function getGallery(lang: Lang): GalleryItem[] {
  const order = readOrder();
  const rank = (id: string) => {
    const i = order.indexOf(id);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  return Object.entries(files)
    .map(([key, mod]) => {
      const abs = path.resolve(process.cwd(), `.${key}`);
      const name = path.basename(key, path.extname(key));
      const base = path.join(path.dirname(abs), name);
      const caption = readCaption(base, lang);
      let date = new Date(0);
      try {
        date = fs.statSync(abs).mtime;
      } catch {}
      return {
        id: name.replace(/[^a-z0-9_-]+/gi, '-').toLowerCase(),
        image: mod.default,
        title: caption?.title ?? '',
        description: caption?.description ?? '',
        date,
        video: videos[`/gallery/${name}.mp4`],
      };
    })
    // Newest first by day; files from the same day (e.g. a fresh git checkout) fall back to name order
    .sort((a, b) => rank(a.id) - rank(b.id) || dayOf(b.date) - dayOf(a.date) || a.id.localeCompare(b.id));
}
