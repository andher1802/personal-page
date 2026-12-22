import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { marked } from 'marked';
import { site } from '../site.config';

type Page = CollectionEntry<'blog'> | CollectionEntry<'projects'>;

const newest = (a: Page, b: Page) => +b.data.date - +a.data.date || a.id.localeCompare(b.id);
const visible = (p: Page) => import.meta.env.DEV || !p.data.draft;

export const allPosts = async () => (await getCollection('blog', visible)).sort(newest);
export const listedPosts = async () => (await allPosts()).filter((p) => p.data.listed);
export const allProjects = async () => (await getCollection('projects', visible)).sort(newest);

export async function getProfile() {
  const profile = await getEntry('profile', 'index');
  if (!profile) throw new Error('src/content/profile/index.md is missing');
  return profile;
}

/** A title or heading without the emoji in front of it (see `hideTitleEmoji` in site.config.ts). */
export const plainTitle = (text: string) =>
  site.hideTitleEmoji ? text.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '') : text;
export const titleOf = (p: Page) => plainTitle(p.data.title);
export const wordCount = (p: Page) => (p.body ?? '').split(/\s+/).filter(Boolean).length;

/** The summary from the front matter, or else the first paragraph as plain text. */
export function excerpt(p: Page, max = 190) {
  const first = marked.lexer(p.body ?? '').find((t) => t.type === 'paragraph');
  const text =
    p.data.summary ??
    (first?.raw ?? '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return text.length <= max ? text : text.slice(0, text.lastIndexOf(' ', max)).replace(/[\s,.;:–—-]+$/, '') + '…';
}

export const markdown = (text: string) => marked.parse(text, { async: false });

export const tagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .replace(/[^a-z0-9#.\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/^\./, '')
    .replace(/#/g, 'sharp');

export const day = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
export const month = (d?: Date) =>
  d ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' }) : 'Present';

/** Every tag with the posts and projects that use it. */
export async function allTags() {
  const tags = new Map<string, { name: string; slug: string; posts: CollectionEntry<'blog'>[]; projects: CollectionEntry<'projects'>[] }>();
  const add = (p: Page) => {
    for (const name of p.data.tags) {
      const slug = tagSlug(name);
      const tag = tags.get(slug) ?? { name, slug, posts: [], projects: [] };
      if (p.collection === 'blog') tag.posts.push(p);
      else tag.projects.push(p);
      tags.set(slug, tag);
    }
  };
  (await allPosts()).forEach(add);
  (await allProjects()).forEach(add);
  return [...tags.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}
