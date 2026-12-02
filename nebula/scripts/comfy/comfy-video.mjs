// Usage: node comfy-video.mjs videos.json outDir <nebulaDir for sharp>
// videos.json: [{ name, image (local path), prompt, width, height, seconds, seed, crf, loop }]
// Output: outDir/<name>.mp4 (with audio) and outDir/<name>-silent.mp4
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const BASE = process.env.COMFY ?? 'http://192.168.50.200:8188';
const [jobsFile, outDir, nebulaDir] = process.argv.slice(2);
const sharp = createRequire(path.join(nebulaDir, 'package.json'))('sharp');
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function upload(file, w, h, name) {
  // Resize/crop the first frame to the exact video size before upload
  const buf = await sharp(file).resize(w, h, { fit: 'cover' }).png().toBuffer();
  const fd = new FormData();
  fd.append('image', new Blob([buf], { type: 'image/png' }), `nebula-site-${name}.png`);
  fd.append('overwrite', 'true');
  const r = await fetch(`${BASE}/upload/image`, { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`upload ${name}: ${r.status} ${await r.text()}`);
  return (await r.json()).name;
}

const saver = (video, prefix, crf) => ({
  class_type: 'SaveVideo',
  inputs: {
    video,
    filename_prefix: prefix,
    format: 'mp4',
    'format.codec': 'h264',
    'format.codec.encoding': 're-encode',
    'format.codec.encoding.crf': crf,
  },
});

function graph(j, imageName) {
  const frames = (() => {
    const a = Math.max(5, Math.round(j.seconds * 24));
    return a + ((5 - (a % 17)) % 17 + 17) % 17;
  })();
  return {
    '1': { class_type: 'UNETLoader', inputs: { unet_name: 'minimax_h3_fl2va_pruned_int8_convrot.safetensors', weight_dtype: 'default' } },
    '2': { class_type: 'LoraLoaderModelOnly', inputs: { model: ['1', 0], lora_name: 'minimax_h3_fl2v_turbo_8step_v1.0_comfyui_bf16.safetensors', strength_model: 1 } },
    '3': { class_type: 'CLIPLoader', inputs: { clip_name: 'qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors', type: 'minimax', device: 'default' } },
    '4': { class_type: 'VAELoader', inputs: { vae_name: 'minimax_h3_video_vae_int8_convrot.safetensors' } },
    '5': { class_type: 'VAELoader', inputs: { vae_name: 'minimax_h3_audio_vae_fp32.safetensors' } },
    '6': { class_type: 'LoadImage', inputs: { image: imageName } },
    '7': {
      class_type: 'MiniMaxH3ImageToVideo',
      // loop: the same image as first and last frame gives a clip that loops seamlessly
      inputs: { clip: ['3', 0], vae: ['4', 0], prompt: j.prompt, width: j.width, height: j.height, length: frames, first_frame: ['6', 0], ...(j.loop ? { last_frame: ['6', 0] } : {}) },
    },
    '8': { class_type: 'RandomNoise', inputs: { noise_seed: j.seed ?? 1 } },
    '9': { class_type: 'KSamplerSelect', inputs: { sampler_name: 'res_multistep' } },
    '10': { class_type: 'BasicScheduler', inputs: { model: ['2', 0], scheduler: 'simple', steps: 8, denoise: 1 } },
    '11': { class_type: 'BasicGuider', inputs: { model: ['2', 0], conditioning: ['7', 0] } },
    '12': {
      class_type: 'SamplerCustomAdvanced',
      inputs: { noise: ['8', 0], guider: ['11', 0], sampler: ['9', 0], sigmas: ['10', 0], latent_image: ['7', 1] },
    },
    '13': { class_type: 'VAEDecode', inputs: { samples: ['12', 0], vae: ['4', 0] } },
    '14': { class_type: 'VAEDecodeAudio', inputs: { samples: ['12', 0], vae: ['5', 0] } },
    '15': { class_type: 'CreateVideo', inputs: { images: ['13', 0], audio: ['14', 0], fps: 24 } },
    '16': saver(['15', 0], `nebula-site/${j.name}`, j.crf ?? 26),
    '17': { class_type: 'CreateVideo', inputs: { images: ['13', 0], fps: 24 } },
    '18': saver(['17', 0], `nebula-site/${j.name}-silent`, j.crf ?? 26),
  };
}

async function fetchOut(item, to) {
  const q = new URLSearchParams({ filename: item.filename, subfolder: item.subfolder, type: item.type });
  fs.writeFileSync(to, Buffer.from(await (await fetch(`${BASE}/view?${q}`)).arrayBuffer()));
}

async function run(j) {
  const out = path.join(outDir, `${j.name}.mp4`);
  if (fs.existsSync(out) && !process.env.FORCE) return console.log(`skip ${j.name}`);
  const t0 = Date.now();
  const img = await upload(j.image, j.width, j.height, j.name);
  const res = await fetch(`${BASE}/prompt`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt: graph(j, img), client_id: 'nebula-site-video' }),
  });
  const body = await res.json();
  if (!res.ok || body.error) throw new Error(`${j.name}: ${JSON.stringify(body.error ?? body.node_errors ?? body).slice(0, 900)}`);
  const id = body.prompt_id;
  const deadline = Date.now() + 30 * 60_000;
  while (Date.now() < deadline) {
    await sleep(5000);
    const e = (await (await fetch(`${BASE}/history/${id}`)).json())[id];
    if (!e) continue;
    if (e.status?.status_str === 'error') throw new Error(`${j.name}: ${JSON.stringify(e.status.messages).slice(-900)}`);
    const pick = (node) => {
      const o = e.outputs?.[node];
      return o && (o.images?.[0] ?? o.videos?.[0] ?? o.gifs?.[0]);
    };
    const a = pick('16');
    const s = pick('18');
    if (a && s) {
      await fetchOut(a, out);
      await fetchOut(s, path.join(outDir, `${j.name}-silent.mp4`));
      const kb = (f) => Math.round(fs.statSync(f).size / 1024);
      return console.log(`ok ${j.name} ${j.width}x${j.height} ${frames(j)}f ${((Date.now() - t0) / 1000).toFixed(0)}s ${kb(out)}KB`);
    }
    if (e.status?.completed) throw new Error(`${j.name}: finished without outputs ${JSON.stringify(Object.keys(e.outputs || {}))}`);
  }
  throw new Error(`${j.name}: timed out`);
}
const frames = (j) => j.seconds * 24;

for (const j of jobs) {
  try {
    await run(j);
  } catch (err) {
    console.error('FAIL', err.message);
  }
}
