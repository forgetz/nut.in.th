---
title: Making every image and clip on this site with ComfyUI at home
summary: Qwen Image 2.1 and MiniMax H3 on a 16GB GPU, driven through the ComfyUI API, for the hero, the gallery, the sub-site covers and short clips
date: 2026-12-02
tags: [ComfyUI, Qwen Image, MiniMax H3]
cover: ../../../../gallery/balloons-over-cappadocia.jpg
coverAlt: Hot air balloons over Cappadocia at sunrise, made with Qwen Image 2.1
---

Almost every image on this site, from the nebula on the home page to the gallery, came from a ComfyUI install on a machine at home with an RTX 5060 Ti 16GB.

## Stills: Qwen Image 2.1

Instead of clicking through the UI, a short Node.js script posts a workflow to `/prompt` and waits on `/history`, one job at a time. Each job is a small JSON entry: name, prompt, size and seed. What I learned:

- **cfg matters:** the template default of 1 gave muddy results, and 4 made them much sharper and cleaner
- **Speed:** about 45 seconds for a 1-megapixel image, about two and a half minutes for the 2560×1440 hero
- **Leave room for text:** the hero prompt puts the nebula on the right and keeps the left side dark and empty, so the heading reads well without any overlay box
- **Look at every result:** a few had garbled shop signs or a bird with two overlapping bodies, and I dropped those

## Video: MiniMax H3 image-to-video

The clips in the gallery, the sub-site cards and the hero each start from a still image used as the first frame, so every clip begins exactly on its poster. With the 8-step turbo LoRA a 5-second clip takes about 2 to 6 minutes, and the files used on the site are only 140 to 620KB.

The model also generates sound. ComfyUI saves two files from one job: one with audio for the gallery (muted at first, with an unmute control) and a silent one for the hero and cards.

One problem: some clips drift in style while they play. The watercolour floating market slowly turned into a photograph, which no longer matched its poster, so I left that clip out.

## Video on the page should not get in the way

- **Hero:** plays once and stops on its last frame, never loops, and is not loaded at all for visitors with reduced motion or data saver turned on
- **Cards:** play only while hovered
- **Gallery:** plays only when you open a clip

## Before publishing

ComfyUI embeds the prompt and workflow in PNG metadata, so every image is re-encoded to JPEG before it is committed. That is now built into `npm run gallery:add`. The old project screenshots were low resolution, so I ran them through RTX Video Super Resolution on ComfyUI at 2 to 3 times their size, which made the text in them noticeably sharper.
