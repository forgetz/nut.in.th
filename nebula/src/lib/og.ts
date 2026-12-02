// Open Graph / social share images, rendered at build time with satori (layout + text) and resvg (PNG).
// Pure JS, so it renders the same on Windows and on GitHub Actions; Thai uses the site's own fonts.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const root = process.cwd();
const font = (pkg: string, file: string) => fs.readFileSync(path.join(root, 'node_modules/@fontsource', pkg, 'files', file));

let fontsCache: Parameters<typeof satori>[1]['fonts'] | null = null;
function fonts() {
  fontsCache ??= [
    { name: 'Display', data: font('chakra-petch', 'chakra-petch-latin-700-normal.woff'), weight: 700, style: 'normal' },
    { name: 'DisplayThai', data: font('chakra-petch', 'chakra-petch-thai-700-normal.woff'), weight: 700, style: 'normal' },
    { name: 'Body', data: font('ibm-plex-sans-thai', 'ibm-plex-sans-thai-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'BodyThai', data: font('ibm-plex-sans-thai', 'ibm-plex-sans-thai-thai-400-normal.woff'), weight: 400, style: 'normal' },
  ];
  return fontsCache;
}

const dataUri = async (file: string, w: number, h: number, fit: 'cover' | 'contain' = 'cover', position = 'centre') => {
  const buf = await sharp(path.join(root, file)).resize(w, h, { fit, position, background: '#05060a' }).jpeg({ quality: 82 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
};
const pngUri = async (file: string, size: number) => {
  const buf = await sharp(path.join(root, file), { density: 300 }).resize(size, size).png().toBuffer();
  return `data:image/png;base64,${buf.toString('base64')}`;
};

// Minimal hyperscript for satori's element tree
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: (Node | string | null | false)[]): Node => ({
  type,
  props: { style, children: children.filter(Boolean) },
});

export interface OgInput {
  title: string;
  subtitle?: string;
  kicker?: string;
  /** Background image, relative to the project root */
  background: string;
  /** Where the subject sits in the background */
  bgPosition?: 'centre' | 'right' | 'left' | 'top' | 'bottom';
  /** Optional screenshot shown in a framed panel on the right */
  side?: string;
  brand?: 'nebula' | 'studio';
}

export async function renderOg(o: OgInput): Promise<Buffer> {
  const W = 1200;
  const H = 630;
  const bg = await dataUri(o.background, W, H, 'cover', o.bgPosition ?? 'centre');
  const studio = o.brand === 'studio';
  const logo = studio
    ? await pngUri('branding/nebula-studio/logo-512.png', 88)
    : await pngUri('public/brand/nebula-mark.svg', 88);
  const side = o.side ? await dataUri(o.side, 440, 330, 'cover', 'top') : null;
  const titleSize = o.title.length > 40 ? 50 : o.title.length > 24 ? 60 : 76;

  const tree = h(
    'div',
    { width: W, height: H, display: 'flex', position: 'relative', backgroundColor: '#05060a', fontFamily: 'Body, BodyThai', color: '#eef1f6' },
    h('img', { position: 'absolute', left: 0, top: 0, width: W, height: H, objectFit: 'cover' }),
    h('div', {
      position: 'absolute',
      left: 0,
      top: 0,
      width: W,
      height: H,
      backgroundImage: side
        ? 'linear-gradient(90deg, rgba(5,6,10,0.94) 0%, rgba(5,6,10,0.86) 55%, rgba(5,6,10,0.55) 100%)'
        : 'linear-gradient(90deg, rgba(5,6,10,0.92) 0%, rgba(5,6,10,0.6) 55%, rgba(5,6,10,0.1) 100%)',
    }),
    // accent line along the bottom
    h('div', {
      position: 'absolute',
      left: 0,
      bottom: 0,
      width: W,
      height: 6,
      backgroundImage: 'linear-gradient(90deg, #8fe3ec, #5cc6d2 40%, #f2a65a)',
    }),
    h(
      'div',
      { position: 'relative', display: 'flex', flexDirection: 'column', padding: '56px 64px 60px', width: side ? 640 : 900, height: H, boxSizing: 'border-box' },
      h(
        'div',
        { display: 'flex', alignItems: 'center', gap: 18 },
        h('img', { width: 64, height: 64, borderRadius: studio ? 16 : 0 }),
        h(
          'div',
          { display: 'flex', flexDirection: 'column' },
          h('div', { fontFamily: 'Display, DisplayThai', fontSize: 30, letterSpacing: studio ? 1 : 8, color: '#ffffff' }, studio ? 'NebulaStudio' : 'NEBULA'),
          h('div', { fontSize: 20, color: '#8fe3ec', letterSpacing: 2 }, o.kicker ?? 'nut.in.th'),
        ),
      ),
      h(
        'div',
        { display: 'flex', flexDirection: 'column', gap: 18, marginTop: 'auto' },
        h('div', { fontFamily: 'Display, DisplayThai', fontSize: titleSize, lineHeight: 1.12, color: '#ffffff' }, o.title),
        o.subtitle ? h('div', { fontSize: 26, lineHeight: 1.45, color: '#c3cad6' }, o.subtitle) : null,
      ),
    ),
    side
      ? h(
          'div',
          {
            position: 'absolute',
            right: 56,
            top: 150,
            display: 'flex',
            width: 440,
            height: 330,
            borderRadius: 18,
            border: '2px solid rgba(143,227,236,0.55)',
            boxShadow: '0 0 40px rgba(92,198,210,0.45)',
            overflow: 'hidden',
          },
          h('img', { width: 440, height: 330, objectFit: 'cover' }),
        )
      : null,
  );
  // satori takes image sources through props.src
  const imgs: Node[] = [];
  const walk = (n: Node) => {
    if (n.type === 'img') imgs.push(n);
    for (const c of (n.props.children as (Node | string)[]) ?? []) if (typeof c === 'object') walk(c);
  };
  walk(tree);
  const [bgImg, logoImg, sideImg] = imgs;
  bgImg.props.src = bg;
  logoImg.props.src = logo;
  if (sideImg && side) sideImg.props.src = side;

  const svg = await satori(tree as never, { width: W, height: H, fonts: fonts() });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
  return sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}
