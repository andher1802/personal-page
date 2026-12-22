import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Folder names become URLs, unchanged: blog/my_post/index.md -> /blog/my_post/
const pages = (dir: string) =>
  glob({
    base: `./src/content/${dir}`,
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/(\/index)?\.md$/, ''),
  });

const blog = defineCollection({
  loader: pages('blog'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      summary: z.string().optional(), // defaults to the first paragraph
      tags: z.array(z.string()).default([]),
      image: image().optional(),
      imageAlt: z.string().default(''),
      listed: z.boolean().default(true), // false: reachable by link, not in lists
      series: z.string().optional(), // posts sharing a series link to each other
      part: z.number().default(0),
      draft: z.boolean().default(false),
    }),
});

const projects = defineCollection({
  loader: pages('projects'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      summary: z.string().optional(),
      tags: z.array(z.string()).default([]),
      image: image().optional(),
      imageAlt: z.string().default(''),
      link: z.url().optional(),
      draft: z.boolean().default(false),
    }),
});

const link = z.object({ label: z.string(), url: z.string() });
const entry = z.object({
  title: z.string(),
  org: z.string(),
  url: z.url().optional(),
  place: z.string().optional(),
  start: z.coerce.date(),
  end: z.coerce.date().optional(),
  link: link.optional(),
  summary: z.string().default(''),
});
export type Entry = z.infer<typeof entry>;

const profile = defineCollection({
  loader: glob({ base: './src/content/profile', pattern: 'index.md' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      fullName: z.string(),
      pronouns: z.string().optional(),
      role: z.string(),
      tagline: z.string(),
      avatar: image(),
      email: z.email(),
      cv: z.string().optional(),
      links: z.array(link),
      interests: z.array(z.string()),
      skills: z.array(z.string()),
      languages: z.array(z.object({ name: z.string(), level: z.string() })),
      awards: z.array(
        z.object({ title: z.string(), url: z.url().optional(), awarder: z.string(), summary: z.string().default('') }),
      ),
      places: z.record(z.string(), z.tuple([z.number(), z.number()])),
      work: z.array(entry),
      education: z.array(entry),
    }),
});

export const collections = { blog, projects, profile };
