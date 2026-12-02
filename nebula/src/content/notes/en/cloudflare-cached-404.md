---
title: The day Cloudflare cached a CSS 404 for four hours
summary: After a deploy the site lost all its styles, even though every file was on the server. The cause was upload order
date: 2026-12-01
tags: [Cloudflare, Cache, Deploy]
---

After one deploy the site came up in Times New Roman on a white page, as if it had no CSS at all.

## The file was there, but returned 404

Requesting the CSS file directly gave a 404. Adding a query string to bypass the cache gave a 200. The headers on the first response said it all:

```
cf-cache-status: HIT
cache-control: max-age=14400
```

Cloudflare had cached a 404 for that file for four hours, while the real file sat on the server.

## How it happened

Astro names CSS files after their content, like `ui.DFblvDKa.css`. Change a style and the name changes. That is usually great: the files can be cached for a long time with no risk of stale copies.

But the deploy script uploaded the folder in name order, so some new HTML pages went up before the new CSS. If anyone opened a page in those few seconds, the browser asked for a CSS file that did not exist yet. Cloudflare got a 404 from the server and kept handing that 404 to everyone.

## Two fixes

1. **Right away:** purge that URL in Cloudflare, then hard-reload the browser
2. **For good:** the deploy script now uploads everything that is not HTML first (CSS, JS, images, fonts, video), then the pages, with `index.html` last. A page that is online can never point at a file that is not there yet

There was a bonus too. Files in `_astro/` never change content, so the script skips the ones the server already has, and later deploys only upload what actually changed.

The short lesson: with a CDN in front, upload order is part of the deploy.
