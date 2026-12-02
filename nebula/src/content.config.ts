import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Projects live in src/content/projects/<lang>/<slug>.md — same slug in both languages.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      year: z.number().int(),
      client: z.string().optional(),
      kind: z.string().optional(), // e.g. "Campaign site"
      role: z.string().optional(),
      stack: z.array(z.string()).default([]),
      link: z.string().url().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      featured: z.boolean().default(false),
    }),
});

// Terms and privacy: src/content/legal/<lang>/{terms,privacy}.md
const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    updated: z.coerce.date(),
  }),
});

// Notes (blog): src/content/notes/<lang>/<slug>.md — same slug in both languages.
// draft: true keeps a post out of the build until it is ready.
const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects, legal, notes };
