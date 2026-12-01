// Usage: node comfy-gen.mjs jobs.json outDir
// jobs.json: [{ "name": "hero-a", "prompt": "...", "negative": "...", "width": 1024, "height": 1024, "seed": 1, "cfg": 1, "steps": 25 }]
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.COMFY ?? 'http://192.168.50.200:8188';
const [jobsFile, outDir] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

const clientId = 'nebula-site-' + Date.now();
const DEFAULT_NEG =
  'text, letters, words, watermark, signature, logo, caption, frame, border, blurry, lowres, jpeg artifacts, deformed, extra fingers, distorted';

function graph(j) {
  return {
    '1': { class_type: 'UNETLoader', inputs: { unet_name: 'qwen_image_2.1_int8_convrot.safetensors', weight_dtype: 'default' } },
    '2': { class_type: 'QwenImage21Cache', inputs: { model: ['1', 0], device: 'auto', dtype: 'default' } },
    '3': { class_type: 'CLIPLoader', inputs: { clip_name: 'qwen3vl_8b_bf16.safetensors', type: 'qwen_image', device: 'default' } },
    '4': { class_type: 'VAELoader', inputs: { vae_name: 'qwen_image_2.1_vae_bf16.safetensors' } },
    '5': {
      class_type: 'TextEncodeQwenImage21',
      inputs: { clip: ['3', 0], prompt: j.prompt, negative_prompt: j.negative ?? DEFAULT_NEG, resolution: 1024 },
    },
    '6': { class_type: 'EmptyLatentImage', inputs: { width: j.width, height: j.height, batch_size: 1 } },
    '7': {
      class_type: 'KSampler',
      inputs: {
        model: ['2', 0],
        positive: ['5', 0],
        negative: ['5', 1],
        latent_image: ['6', 0],
        seed: j.seed ?? Math.floor(Math.random() * 1e12),
        steps: j.steps ?? 25,
        cfg: j.cfg ?? 1,
        sampler_name: 'euler',
        scheduler: 'simple',
        denoise: 1,
      },
    },
    '8': { class_type: 'VAEDecode', inputs: { samples: ['7', 0], vae: ['4', 0] } },
    '9': { class_type: 'SaveImage', inputs: { images: ['8', 0], filename_prefix: `nebula-site/${j.name}` } },
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(j) {
  const out = path.join(outDir, `${j.name}.png`);
  if (fs.existsSync(out) && !process.env.FORCE) return console.log(`skip ${j.name} (exists)`);
  const t0 = Date.now();
  const res = await fetch(`${BASE}/prompt`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt: graph(j), client_id: clientId }),
  });
  const body = await res.json();
  if (!res.ok || body.error) throw new Error(`${j.name}: ${JSON.stringify(body.error ?? body.node_errors ?? body).slice(0, 600)}`);
  const id = body.prompt_id;
  const deadline = Date.now() + 15 * 60_000;
  while (Date.now() < deadline) {
    await sleep(3000);
    const h = await (await fetch(`${BASE}/history/${id}`)).json();
    const e = h[id];
    if (!e) continue;
    if (e.status?.status_str === 'error') throw new Error(`${j.name}: ${JSON.stringify(e.status.messages).slice(0, 600)}`);
    const img = e.outputs?.['9']?.images?.[0];
    if (img) {
      const q = new URLSearchParams({ filename: img.filename, subfolder: img.subfolder, type: img.type });
      const buf = Buffer.from(await (await fetch(`${BASE}/view?${q}`)).arrayBuffer());
      fs.writeFileSync(out, buf);
      return console.log(`ok ${j.name} ${j.width}x${j.height} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
  throw new Error(`${j.name}: timed out`);
}

for (const j of jobs) {
  try {
    await run(j);
  } catch (err) {
    console.error('FAIL', err.message);
  }
}
