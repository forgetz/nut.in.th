---
title: Privacy policy
summary: How nut.in.th and its apps (NebulaStudio, Lunax Gold, Hyperion, 24fps, Polaris) handle your data, including Google user data, under Thailand's PDPA
updated: 2026-12-01
---

<!-- CONFIRM every line marked CONFIRM against how the apps really work before retrying Google verification. -->

## Who this policy covers

This policy covers the website **nut.in.th** and the apps run by its owner, Nut, on its sub-domains:

- **NebulaStudio**: [nebula.nut.in.th](https://nebula.nut.in.th/login), YouTube Shorts automation ([about NebulaStudio](/nebula-studio/))
- **Lunax Gold**: [lunax.nut.in.th](https://lunax.nut.in.th/), a gold trading bot dashboard for MetaTrader 5
- **Hyperion**: [hyperion.nut.in.th](https://hyperion.nut.in.th/), Idea Autopilot, a bot that researches and builds ideas
- **24fps**: [24fps.nut.in.th](https://24fps.nut.in.th/login), an AI film studio using local ComfyUI video models
- **Polaris**: [polaris.nut.in.th](https://polaris.nut.in.th/), a Cloudflare Tunnel manager for the owner's machine

The apps are private tools. Only Google accounts that the owner has added can sign in. This policy follows Thailand's Personal Data Protection Act B.E. 2562 (PDPA).

## Data controller

The owner of nut.in.th is the data controller. Contact: [hello@nut.in.th](mailto:hello@nut.in.th) <!-- CONFIRM: contact address -->

## The website nut.in.th

nut.in.th is a static portfolio site. It has no accounts, no data-collection forms and no advertising cookies.

- **Server logs**: the hosting provider and Cloudflare may record technical data such as IP address, browser type, pages requested and time, for security and operations
- **Emails you send**: if you get in touch by email, we receive your name, email address and message
- **Language preference**: the site remembers your chosen language in your own browser (localStorage). This is not sent to us

The website does not use visitor analytics or tracking cookies. Fonts and images are served from our own server.

## Google sign-in (all apps)

Every app signs in with Google and requests these basic permissions:

- **openid, email, profile**: your Google account ID, email address, name and profile picture

They are used only to sign you in, check that your account is on the app's allowed list, and show who is signed in. **Lunax Gold, Hyperion, 24fps and Polaris request nothing else from Google.**

## NebulaStudio and YouTube

NebulaStudio additionally requests access to YouTube, so that it can publish the Shorts you create to your own channel:

- **YouTube upload** (`https://www.googleapis.com/auth/youtube.upload`): permission to upload videos to the YouTube channel you choose. Used only to upload the Shorts you prepare in NebulaStudio, when you publish or schedule them
- **YouTube account** (`https://www.googleapis.com/auth/youtube.readonly`): your channel name, your playlists, and the status of videos uploaded through NebulaStudio. Used to let you choose the channel and playlist, and to show whether each upload is processing, published or failed <!-- CONFIRM: if the app requests the full "youtube" scope instead, change this line and say exactly what it manages -->

NebulaStudio never uploads anything unless you ask it to, and it does not access your Gmail, Google Drive, contacts or any other Google service.

NebulaStudio uses YouTube API Services. By using NebulaStudio you agree to be bound by the [YouTube Terms of Service](https://www.youtube.com/t/terms). Google's use of your data is described in the [Google Privacy Policy](https://policies.google.com/privacy).

## How Google user data is used

- Only to provide the features of the app you signed in to, for your own account
- Not sold, rented or shared with anyone, except with Google itself when an app calls a Google API on your behalf, or where the law requires it
- Not used for advertising, and not used to train AI or machine-learning models
- Not read by people, except the owner when you ask for help, for security, or where the law requires it

## Limited Use

The use and transfer of information received from Google APIs by NebulaStudio, Lunax Gold, Hyperion, 24fps and Polaris will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.

## Storage and security

- Sign-in sessions are kept in a secure cookie and last up to 7 days <!-- CONFIRM: session length per app -->
- NebulaStudio stores its OAuth access and refresh tokens on its server so that scheduled uploads can run while you are away. They are used only to call Google APIs for your own account <!-- CONFIRM: where tokens are stored and whether they are encrypted at rest -->
- NebulaStudio keeps videos and their titles, descriptions and schedules until they are uploaded, then for up to 30 days so you can see the history <!-- CONFIRM: real retention period -->
- All connections use HTTPS, and only the owner has administrative access to the servers

## Keeping and deleting your data

- Your data is kept while your account is active in an app
- To delete it, email [hello@nut.in.th](mailto:hello@nut.in.th). Your profile data, tokens and stored files will be deleted within 30 days <!-- CONFIRM: timing -->
- You can remove any app's access to your Google account at any time at [myaccount.google.com/permissions](https://myaccount.google.com/permissions)
- Videos already published to YouTube stay on your channel until you remove them in YouTube

## Your rights

Under the PDPA you may request access to, a copy of, correction, deletion, restriction or portability of your personal data, object to processing, and complain to the Personal Data Protection Committee. To exercise these rights, email [hello@nut.in.th](mailto:hello@nut.in.th).

## Links to other sites

Links to other sites, such as GitHub or YouTube, are covered by those sites' own privacy policies.

## Changes

If this policy changes, the date at the top of this page will be updated. Changes that affect how Google user data is used will be shown in the affected app before they apply.
