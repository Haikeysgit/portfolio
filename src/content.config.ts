import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { TRACKS } from './lib/projects';

const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    tracks: z.array(z.enum(TRACKS)).min(1),
    summary: z.string(),
    proof: z.string().optional(),
    role: z.string().optional(),
    team: z.string().optional(),
    stack: z.array(z.string()),
    links: z.array(z.object({ label: z.string(), href: z.string().url() })),
    status: z.string().optional(),
    order: z.number(),
    cover: z.string(),
    shots: z
      .array(z.object({ src: z.string(), alt: z.string(), device: z.enum(['desktop', 'mobile']) }))
      .default([]),
    /** Shown big on the homepage. rank 1 comes first; only the top three are shown. */
    featured: z
      .object({
        rank: z.number().int().min(1),
        /** Short job title, e.g. "AI Engineer". The full role stays on the project page. */
        role: z.string(),
        /** Screenshots for the panel. Default: the first desktop and first mobile shot. */
        desktop: z.string().optional(),
        mobile: z.string().optional(),
      })
      .optional(),
    demo: z.enum(['squadjar', 'kedge', 'hsbyfiona', 'bulkhead', 'prador', 'banter']).optional(),
  }),
});

export const collections = { projects };
