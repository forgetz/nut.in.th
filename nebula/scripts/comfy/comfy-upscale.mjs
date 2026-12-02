// Upscale images with NVIDIA RTX Video Super Resolution on ComfyUI.
//   node scripts/comfy/comfy-upscale.mjs <outDir> <scale> <image> [image...]
// Output: <outDir>/<name>.png (lossless; re-encode before committing)
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.COMFY ?? 'http://192.168.50.200:8188';
const [outDir, scaleArg, ...files] = process.argv.slice(2);
const scale = Number(scaleArg);
if (!outDir || !(scale >= 1 && scale <= 4) || !files.length) {
  console.error('Usage: node comfy-upscale.mjs <outDir> <scale 1-4> <image> [image...]');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function upscale(file) {
  const name = path.basename(file, path.extname(file));
  const fd = new FormData();
  fd.append('image', new Blob([fs.readFileSync(file)]), `upscale-${path.basename(file)}`);
  fd.append('overwrite', 'true');
  const up = await (await fetch(`${BASE}/upload/image`, { method: 'POST', body: fd })).json();
  const prompt = {
    '1': { class_type: 'LoadImage', inputs: { image: up.name } },
    '2': {
      class_type: 'RTXVideoSuperResolution',
      inputs: { images: ['1', 0], resize_type: 'scale by multiplier', 'resize_type.scale': scale, quality: 'ULTRA' },
    },
    '3': { class_type: 'SaveImage', inputs: { images: ['2', 0], filename_prefix: `nebula-site/upscale-${name}` } },
  };
  const res = await fetch(`${BASE}/prompt`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt, client_id: 'nebula-site-upscale' }),
  });
  const body = await res.json();
  if (!res.ok || body.error) throw new Error(`${name}: ${JSON.stringify(body.error ?? body.node_errors).slice(0, 500)}`);
  for (let i = 0; i < 120; i++) {
    await sleep(1000);
    const e = (await (await fetch(`${BASE}/history/${body.prompt_id}`)).json())[body.prompt_id];
    if (!e) continue;
    if (e.status?.status_str === 'error') throw new Error(`${name}: ${JSON.stringify(e.status.messages).slice(-500)}`);
    const img = e.outputs?.['3']?.images?.[0];
    if (img) {
      const q = new URLSearchParams({ filename: img.filename, subfolder: img.subfolder, type: img.type });
      fs.writeFileSync(path.join(outDir, `${name}.png`), Buffer.from(await (await fetch(`${BASE}/view?${q}`)).arrayBuffer()));
      return console.log(`ok ${name}`);
    }
  }
  throw new Error(`${name}: timed out`);
}

for (const f of files) {
  try {
    await upscale(f);
  } catch (err) {
    console.error('FAIL', err.message);
  }
}
