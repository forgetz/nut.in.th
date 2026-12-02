// NebulaStudio — public information used by /nebula-studio/ pages (Google OAuth verification).
// The name must match the OAuth consent screen exactly: "NebulaStudio".
import { site } from '../i18n/ui';

export const studio = {
  name: 'NebulaStudio',
  tagline: 'YouTube Shorts automation',
  appUrl: 'https://nebula.nut.in.th/login',
  appHost: 'nebula.nut.in.th',
  home: '/nebula-studio/',
  privacy: '/en/privacy/',
  terms: '/en/terms/',
  developer: `${site.owner} · nut.in.th`,
  email: site.email, // inbox for privacy and deletion requests
};

// Must match the scopes requested in the app's OAuth config and in Google Cloud Console.
export const scopes = [
  {
    scope: 'openid, email, profile',
    url: 'openid · …/auth/userinfo.email · …/auth/userinfo.profile',
    what: 'Your Google account ID, email address, name and profile picture',
    why: 'To sign you in, check that your account is on the allowed list, and show who is signed in',
  },
  {
    scope: 'YouTube upload',
    url: 'https://www.googleapis.com/auth/youtube.upload',
    what: 'Permission to upload videos to the YouTube channel you choose',
    why: 'To publish the Shorts you create in NebulaStudio to your channel, only when you publish or schedule them',
  },
  {
    scope: 'Manage your YouTube account',
    url: 'https://www.googleapis.com/auth/youtube',
    what: 'Your channel, playlists and the videos uploaded through NebulaStudio',
    why: 'To let you pick the channel and playlist, set titles, descriptions, thumbnails and privacy, and show whether each upload is processing, published or failed',
  },
  {
    scope: 'YouTube over a secure connection',
    url: 'https://www.googleapis.com/auth/youtube.force-ssl',
    what: 'Video details and captions of your videos, and the ability to delete a video',
    why: 'To update details and captions of Shorts made in NebulaStudio. It deletes a video only when you ask it to',
  },
  {
    scope: 'YouTube third-party links',
    url: 'https://www.googleapis.com/auth/youtube.third-party-link.creator',
    what: 'The links between your YouTube channel and other services',
    why: 'To connect your YouTube channel to NebulaStudio and show that link in YouTube',
  },
  {
    scope: 'Download your YouTube videos',
    url: 'https://www.googleapis.com/auth/youtube.download',
    what: 'Copies of videos on your own channel',
    why: 'To download a Short you already published so you can re-edit or keep a copy of it in NebulaStudio',
  },
];

export const limitedUse =
  "NebulaStudio's use and transfer of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements.";
