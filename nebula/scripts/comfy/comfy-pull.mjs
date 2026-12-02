// Pull recent ComfyUI outputs into a local inbox, then add the ones you like to the gallery.
//
//   npm run gallery:pull            download the 20 newest images/videos into inbox/ (git-ignored)
//   npm run gallery:pull -- 50      ... the 50 newest
//   npm run gallery:add -- inbox/ComfyUI_00042_.png koi-pond "Koi pond" "บ่อปลาคาร์ป"
//
// "add" re-encodes images to JPEG (this strips the prompt/workflow ComfyUI embeds in PNG metadata),
// copies .mp4 files as they are, and writes the EN/TH title files next to them.
// Then build or deploy as usual.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const BASE = process.env.COMFY ?? 'http://192.168.50.200:8188';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const inbox = path.join(root, 'inbox');
const gallery = path.join(root, 'gallery');
const [cmd, ...args] = process.argv.slice(2);

async function pull(count = 20) {
  let res;
  try {
    res = await fetch(`${BASE}/history?max_items=${Math.max(count * 3, 60)}`, { signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new Error(`Cannot reach ComfyUI at ${BASE}. Is it running? (set COMFY=http://host:port to change)`);
  }
  const history = await res.json();
  // History is keyed by prompt id; newest entries come last
  const files = [];
  for (const entry of Object.values(history).reverse()) {
    for (const out of Object.values(entry.outputs ?? {})) {
      for (const f of [...(out.images ?? []), ...(out.videos ?? []), ...(out.gifs ?? [])]) {
        if (f.type === 'output' && /\.(png|jpe?g|webp|mp4)$/i.test(f.filename)) files.push(f);
      }
    }
  }
  const pick = files.slice(0, count);
  if (!pick.length) return console.log('No outputs found in ComfyUI history.');
  fs.mkdirSync(inbox, { recursive: true });
  let n = 0;
  for (const f of pick) {
    const name = `${f.subfolder ? f.subfolder.replace(/[\\/]/g, '_') + '_' : ''}${f.filename}`;
    const to = path.join(inbox, name);
    if (fs.existsSync(to)) continue;
    const q = new URLSearchParams({ filename: f.filename, subfolder: f.subfolder ?? '', type: f.type });
    const buf = Buffer.from(await (await fetch(`${BASE}/view?${q}`)).arrayBuffer());
    fs.writeFileSync(to, buf);
    n++;
    console.log('  ' + path.relative(root, to));
  }
  console.log(`Pulled ${n} new file(s) into inbox/ (${pick.length - n} already there). Look through them, then use gallery:add.`);
}

async function add(file, slug, en, th) {
  if (!file || !slug || !en) {
    throw new Error('Usage: npm run gallery:add -- <file> <slug> "<English title>" ["<Thai title>"]');
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('slug must be lowercase words joined by hyphens, e.g. koi-pond');
  const src = path.resolve(root, file);
  if (!fs.existsSync(src)) throw new Error(`File not found: ${file}`);
  fs.mkdirSync(gallery, { recursive: true });
  if (/\.mp4$/i.test(src)) {
    if (!fs.existsSync(path.join(gallery, `${slug}.jpg`))) {
      console.warn(`Note: gallery/${slug}.jpg does not exist yet. A video needs an image with the same name as its poster.`);
    }
    fs.copyFileSync(src, path.join(gallery, `${slug}.mp4`));
    console.log(`Added gallery/${slug}.mp4`);
  } else {
    await sharp(src).rotate().jpeg({ quality: 92, mozjpeg: true }).toFile(path.join(gallery, `${slug}.jpg`));
    console.log(`Added gallery/${slug}.jpg (metadata stripped)`);
  }
  fs.writeFileSync(path.join(gallery, `${slug}.txt`), en.trim() + '\n');
  if (th) fs.writeFileSync(path.join(gallery, `${slug}.th.txt`), th.trim() + '\n');
  console.log('Titles saved. Add the slug to gallery/order.txt if you want it in a specific position.');
}

try {
  if (cmd === 'pull') await pull(Number(args[0]) || 20);
  else if (cmd === 'add') await add(...args);
  else console.log('Commands: pull [count] | add <file> <slug> "<EN title>" ["<TH title>"]');
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
