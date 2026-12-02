---
title: Behind nut.in.th, the Nebula version
summary: Why I replaced my old PHP site with a bilingual static build, and the small systems that keep it easy to run
date: 2026-12-02
tags: [Astro, Static site, FTP]
cover: ../../../assets/work/nebula.jpg
coverAlt: Screenshot of the nut.in.th home page
---

My old site was PHP from 2016. It worked, but every small change meant remembering which file included what. So I started over and called this version Nebula.

## Why static

Most of my work is on the back end, but a portfolio does not need one. The content rarely changes, there are no accounts and no forms. I picked Astro, which builds plain HTML:

- It runs on any host that accepts files over FTP
- There is no server code to patch or worry about
- It loads fast, because images are turned into several WebP sizes at build time

## Two languages on every page

Every page is in Thai and English, including the terms of service and the privacy policy. The privacy policy is shared by all the apps on nut.in.th, with a section per app saying which Google permissions it asks for, so there is one page to point Google's reviewers at.

## Content lives in files, not in code

Each project is one markdown file per language. A gallery item is an image with a small text file holding its title; drop a video with the same name next to it and it becomes a playable clip. The order is a plain `order.txt`, one name per line. Adding something means adding a file and building again.

## Deploying

The deploy script uploads CSS, images and video first, then the HTML pages, and skips files the server already has. That order has a story, which I wrote up in [another note](/en/notes/cloudflare-cached-404/). GitHub Actions now builds the site on every push to master as well.
