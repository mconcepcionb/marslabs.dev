import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const metrics = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/metrics' }),
  schema: z.object({
    min: z.number(),
    max: z.number(),
    unit: z.string().default(''),
    text: z.string(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    icon: z.string(),
    summary: z.string(),
    order: z.number().default(0),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    status: z.enum(['en-curso', 'entregado', 'personal', 'archivado']),
    tags: z.array(z.string()).default([]),
    summary: z.string(),
    year: z.number(),
    featured: z.boolean().default(false),
    order: z.number().default(0),
  }),
});

const comics = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/comics' }),
  schema: z.object({
    title: z.string(),
    alt: z.string(),
    description: z.string().optional(),
    order: z.number(),
    readingOrder: z.number(),
    date: z.coerce.date(),
    characters: z.array(z.string()).default([]),
    topics: z.array(z.string()).min(1),
    source: z.string(),
    transcript: z.string().optional(),
  }),
});

const comicCharacters = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/comic-characters' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    affiliation: z.enum([
      'protagonists',
      'aperta-daemonica',
      'ecclesia-anthropica',
      'independent-demons',
      'human-characters',
    ]),
    alt: z.string(),
    order: z.number(),
    source: z.string(),
    bio: z.string(),
  }),
});

const topics = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/topics' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    order: z.number().default(0),
  }),
});

const arcs = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/arcs' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().default(0),
    strips: z.array(z.string()).min(1),
  }),
});

export const collections = {
  blog,
  metrics,
  services,
  projects,
  comics,
  comicCharacters,
  topics,
  arcs,
};
