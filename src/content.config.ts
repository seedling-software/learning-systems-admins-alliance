// The resource library: one Markdown file per piece in /resources. The rules below are checked
// on every build, so a piece can't go live without a summary, a "last checked" date and sources.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { kinds, topics, lmsOptions } from './lib/resources.js';

const resources = defineCollection({
  loader: glob({ pattern: '*.md', base: './resources' }),
  schema: z
    .object({
      title: z.string().min(4).max(80),
      summary: z.string().min(20).max(200),
      kind: z.enum(kinds),
      topic: z.enum(topics),
      lms: z.array(z.enum(lmsOptions)).min(1),
      // planned: listed on this computer only, as a placeholder. Not live, no page.
      status: z.enum(['planned', 'draft', 'published']),
      lastChecked: z.coerce.date().optional(),
      sources: z
        .array(z.object({ name: z.string().min(2), url: z.url({ protocol: /^https$/ }) }))
        .default([]),
    })
    .refine((d) => d.status === 'planned' || (d.lastChecked && d.sources.length > 0), {
      message: 'A draft or published piece needs lastChecked and at least one source.',
    }),
});

export const collections = { resources };
