---
title: Behind nut.in.th, the Nebula version
summary: Why the site moved from PHP to a bilingual static build, and how a local ComfyUI made every image and clip on it
date: 2026-12-02
tags: [Astro, ComfyUI, FTP]
draft: true
---

<!-- Draft: rewrite in your own voice, then set draft to false to publish -->

## From PHP to static

The old site was PHP from 2016. This version is built with Astro and outputs plain HTML, so it runs on any host that accepts files over FTP, with no server code to maintain.

## Two languages on every page

Every page exists in Thai and English, including the terms of service and the privacy policy, which is now one shared policy for all the apps on nut.in.th.

## Images and video made locally

The hero, the gallery and the sub-site covers were made with Qwen Image 2.1 on a local ComfyUI. The short clips come from MiniMax H3 image-to-video, started from each still, so every clip begins exactly on its poster.

## Deploying

Pushing to master runs a GitHub Actions job that builds the site and uploads it over FTP. Assets go up before pages, so Cloudflare never caches a page whose CSS is not there yet.
