/** Plain-text copies of the site for AI agents: Markdown pages, /llms.txt and /llms-full.txt. */
import type { CollectionEntry } from 'astro:content';
import { site } from '../site.config';
import { allPosts, allProjects, excerpt, getProfile, month, plainTitle, titleOf } from './content';

type Page = CollectionEntry<'blog'> | CollectionEntry<'projects'>;

const folder = (p: Page) => (p.collection === 'blog' ? 'blog' : 'projects');
export const pageUrl = (p: Page) => `${site.url}/${folder(p)}/${p.id}/`;
export const markdownUrl = (p: Page) => `${site.url}/${folder(p)}/${p.id}.md`;
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Links that start at the site root get the full address; pictures stored beside a post become their description. */
const portable = (body: string) =>
  body
    .replace(/!\[([^\]]*)\]\((?!https?:)[^)]*\)/g, (_, alt: string) => (alt ? `[Image: ${alt}]` : ''))
    .replace(/\]\(\/(?!\/)/g, `](${site.url}/`);

const headingsWithoutEmoji = (body: string) => body.replace(/^(#{1,6} )(.*)$/gm, (_, marks: string, text: string) => marks + plainTitle(text));

export async function asMarkdown(p: Page, level = 1) {
  const { data: me } = await getProfile();
  const deeper = '#'.repeat(level - 1);
  const lines = [
    `${'#'.repeat(level)} ${titleOf(p)}`,
    '',
    `> ${excerpt(p, 300)}`,
    '',
    `- Author: ${me.fullName}`,
    `- Published: ${iso(p.data.date)}${p.data.updated ? `, updated ${iso(p.data.updated)}` : ''}`,
    `- Web page: ${pageUrl(p)}`,
    ...('link' in p.data && p.data.link ? [`- Source: ${p.data.link}`] : []),
    ...(p.data.tags.length ? [`- Topics: ${p.data.tags.join(', ')}`] : []),
    `- License: ${site.license.label}`,
    '',
  ];
  if (p.collection === 'blog' && p.data.takeaways.length)
    lines.push(`${deeper}## Key points`, '', ...p.data.takeaways.map((t) => `- ${t}`), '');
  const body = headingsWithoutEmoji(portable((p.body ?? '').trim()));
  lines.push(level === 1 ? body : body.replace(/^(#{1,5}) /gm, `$1${deeper} `));
  return lines.join('\n') + '\n';
}

const about = async () => {
  const profile = await getProfile();
  const me = profile.data;
  const job = me.work.find((w) => !w.end);
  return { profile, me, job };
};

/** /llms.txt: a short map of the site, in the llmstxt.org layout. */
export async function llmsIndex() {
  const { me, job } = await about();
  const item = (p: Page) => `- [${titleOf(p)}](${markdownUrl(p)}): ${excerpt(p, 200)}`;
  return [
    `# ${me.fullName}`,
    '',
    `> ${site.description}`,
    '',
    `${me.name} is a ${me.role.toLowerCase()}${job ? `, currently ${job.title.toLowerCase()} at ${job.org}` : ''}. ${me.tagline}`,
    `This is his personal site. Posts and projects are also available as Markdown at the links below.`,
    '',
    '## Blog posts',
    '',
    ...(await allPosts()).map(item),
    '',
    '## Projects',
    '',
    ...(await allProjects()).map(item),
    '',
    '## About',
    '',
    `- [Home](${site.url}/): Professional summary, interests and links`,
    `- [Experience](${site.url}/experience/): Work history, education, skills, languages and awards`,
    ...me.links.map((l) => `- [${l.label}](${l.url})`),
    '',
    '## Optional',
    '',
    `- [Everything in one file](${site.url}/llms-full.txt): The profile, work history and full text of every post and project`,
    `- [RSS feed](${site.url}/index.xml)`,
    '',
  ].join('\n');
}

/** /llms-full.txt: the profile and every post and project in one Markdown file. */
export async function llmsFull() {
  const { profile, me } = await about();
  const entry = (e: (typeof me.work)[number]) =>
    [`### ${e.title}, ${e.org} (${month(e.start)} to ${month(e.end)})`, '', e.summary.trim(), ''].join('\n');
  const parts = [
    `# ${me.fullName}`,
    '',
    `> ${site.description}`,
    '',
    `- Web site: ${site.url}/`,
    ...me.links.map((l) => `- ${l.label}: ${l.url}`),
    `- Interests: ${me.interests.join(', ')}`,
    `- Skills: ${me.skills.join(', ')}`,
    `- Languages: ${me.languages.map((l) => `${l.name} (${l.level})`).join(', ')}`,
    '',
    (profile.body ?? '').trim(),
    '',
    '## Work',
    '',
    ...me.work.map(entry),
    '## Education',
    '',
    ...me.education.map(entry),
    '## Awards',
    '',
    ...me.awards.map((a) => `- ${a.title}, ${a.awarder}. ${a.summary}`),
    '',
    '## Blog posts',
    '',
  ];
  for (const p of await allPosts()) parts.push(await asMarkdown(p, 3));
  parts.push('## Projects', '');
  for (const p of await allProjects()) parts.push(await asMarkdown(p, 3));
  return parts.join('\n');
}
