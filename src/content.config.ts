import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COVERS } from './lib/covers';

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
      updated: z.coerce.date().optional(), // set when you revise a post; search engines read it
      summary: z.string().optional(), // one sentence, up to 155 characters; shown in lists and search results
      takeaways: z.array(z.string()).default([]), // "Key points" box at the top of the post
      tags: z.array(z.string()).default([]),
      cover: z.enum(COVERS).optional(), // a drawn cover from src/lib/covers.ts
      image: image().optional(), // or your own picture, used when there is no cover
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
      updated: z.coerce.date().optional(),
      summary: z.string().optional(), // one sentence, up to 155 characters
      tags: z.array(z.string()).default([]),
      image: image().optional(),
      imageAlt: z.string().default(''),
      link: z.url().optional(),
      // The fact rows on project cards and pages. Leave out what does not apply.
      role: z.string().optional(), // "Sole developer"
      methods: z.array(z.string()).default([]),
      tools: z.array(z.string()).default([]),
      outcome: z.string().optional(), // one short result
      map: projectMap.optional(), // replaces the image on the site; the image stays as the social card
      draft: z.boolean().default(false),
    }),
});

const lonLat = z.tuple([z.number(), z.number()]); // [longitude, latitude]

/** One thing drawn on a project map. Say where it is with `at`, `states`, `countries` or `polygon`. */
const mapLayer = z.object({
  name: z.string(),
  at: lonLat.optional(), // a point; with radiusKm, a circle
  radiusKm: z.number().positive().optional(),
  states: z.array(z.string()).optional(), // US state names
  countries: z.array(z.string()).optional(), // country names as in Natural Earth
  polygon: z.array(lonLat).min(3).optional(),
  value: z.number().optional(), // sets colour and height
  label: z.string().optional(), // shown on the map and in the list beside it
  marker: z.boolean().default(true),
  side: z.enum(['left', 'right']).default('right'), // which side of the point the label sits on
});

const projectMap = z.object({
  caption: z.string(), // say where the numbers come from
  unit: z.string().optional(), // what `value` measures
  pitch: z.number().min(0).max(70).default(50),
  bearing: z.number().default(-12),
  relief: z.number().default(0.15), // height of the tallest shape, as a share of the map's width
  layers: z.array(mapLayer).min(1),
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

/** A group of skills on the home and experience pages. Links may start with `/` for pages of this site. */
const expertise = z.object({
  title: z.string(),
  summary: z.string(),
  stack: z.array(z.string()),
  evidence: z.array(link).default([]),
});
/** A peer-reviewed study. `project` is the folder name of the project page about it, if there is one. */
const publication = z.object({
  title: z.string(), // exactly as published
  authors: z.string().optional(),
  journal: z.string(),
  year: z.number(),
  date: z.coerce.date().optional(), // the day it was published, when known
  citation: z.string().optional(), // volume and pages, as the journal cites it
  doi: z.string().optional(),
  url: z.url(),
  project: z.string().optional(),
});
export type Publication = z.infer<typeof publication>;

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
      location: z.string().optional(), // "Berlin, Germany"
      openTo: z.string().optional(), // what you want to be contacted for; shown in the footer and to AI agents
      // The "Work with me" page: what you can be hired for, and where.
      hire: z
        .object({
          roles: z.array(z.string()).default([]), // job titles you fit, as a recruiter would search for them
          engagements: z.array(z.string()).default([]), // "Full-time roles", "Consulting projects"
          workMode: z.string().optional(), // "Remote, from Berlin"
          authorization: z.string().optional(), // "Authorized to work in Germany"
        })
        .optional(),
      links: z.array(link),
      domains: z.array(z.string()), // the fields you work in, most important first
      highlights: z.array(z.object({ label: z.string(), value: z.string(), note: z.string().optional(), url: z.string().optional() })).default([]),
      expertise: z.array(expertise),
      publications: z.array(publication).default([]),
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
