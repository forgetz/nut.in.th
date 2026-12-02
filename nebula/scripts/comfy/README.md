# ComfyUI helpers

Scripts used to make the site's generated images and clips. They talk to a ComfyUI server
(default `http://192.168.50.200:8188`, override with `COMFY=http://host:port`) and run one job at a time.

## Images — Qwen Image 2.1

```bash
node scripts/comfy/comfy-gen.mjs scripts/comfy/examples/images.json out
```

Each job: `name`, `prompt`, optional `negative`, `width`, `height`, `seed`, `cfg` (4 works well), `steps` (25).
Output: `out/<name>.png`. Existing files are skipped unless `FORCE=1`.

## Video — MiniMax H3 image-to-video

```bash
node scripts/comfy/comfy-video.mjs scripts/comfy/examples/videos.json out .
```

Each job: `name`, `image` (first frame), `prompt` (refer to the image as `<Picture 1>`), `width`, `height`
(multiples of 32, match the image's aspect), `seconds` (5), `seed`, optional `crf` (26), optional `loop: true`
(uses the image as first and last frame so the clip loops seamlessly).
Uses the 8-step turbo LoRA. Output: `out/<name>.mp4` (with audio) and `out/<name>-silent.mp4`.
About 2–6 minutes per 5-second clip on an RTX 5060 Ti.

## Before publishing

- Look at every result; drop anything with garbled text, extra limbs or style drift
- Re-encode PNGs (e.g. with sharp) before committing; ComfyUI embeds the prompt and workflow in PNG metadata
- Put files where the site expects them (see the main README, "Images and video")

## Pull from ComfyUI into the gallery

```bash
npm run gallery:pull            # newest 20 outputs -> inbox/ (git-ignored)
npm run gallery:pull -- 50      # newest 50
npm run gallery:add -- inbox/ComfyUI_00042_.png koi-pond "Koi pond" "บ่อปลาคาร์ป"
npm run gallery:add -- inbox/clip_00007_.mp4 koi-pond "Koi pond" "บ่อปลาคาร์ป"   # video for an existing image
```

`add` re-encodes images to JPEG (strips the embedded prompt/workflow) and writes the title files.
Add the slug to `gallery/order.txt` to control its position, then deploy.
