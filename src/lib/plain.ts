/** Plain-text copies of the site for AI agents: Markdown pages, /llms.txt and /llms-full.txt. */
import type { CollectionEntry } from 'astro:content';
import type { Entry, Publication } from '../content.config';
import { site } from '../site.config';
import { allPosts, allProjects, excerpt, getProfile, month, plainTitle, titleOf } from './content';
import { absolute, currentJob, degree, doiUrl, publicationOf, reference, shortOrg, stack } from './profile';

type Page = CollectionEntry<'blog'> | CollectionEntry<'projects'>;
type Me = CollectionEntry<'profile'>['data'];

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

/** A project's facts: who did what with which tools, and where it was published. */
const projectFacts = (me: Me, p: CollectionEntry<'projects'>) => {
  const paper = publicationOf(me, p.id);
  return [
    ...(p.data.role ? [`- Role: ${p.data.role}`] : []),
    ...(p.data.methods.length ? [`- Methods: ${p.data.methods.join(', ')}`] : []),
    ...(p.data.tools.length ? [`- Tools: ${p.data.tools.join(', ')}`] : []),
    ...(p.data.outcome ? [`- Outcome: ${p.data.outcome}`] : []),
    ...(paper ? [`- Paper: ${cite(paper)}`] : []),
  ];
};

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
    ...(p.collection === 'projects' ? projectFacts(me, p) : []),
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

/* ---------- the profile, as facts ---------- */

const about = async () => {
  const profile = await getProfile();
  return { profile, me: profile.data };
};

/** One study as a citation: authors, title, journal reference and link. */
const cite = (p: Publication) => `${p.authors ? `${p.authors.replace(/\.$/, '')}. ` : ''}${p.title}. ${reference(p)}. ${doiUrl(p)}`;

/** The profile as a list an agent can match a query against: role, domain, degree, stack, location and contact. */
function factLines(me: Me) {
  const job = currentJob(me);
  const top = me.education[0];
  return [
    `- Role: ${me.role}`,
    ...(job ? [`- Now: ${job.title} at ${job.org}, since ${iso(job.start).slice(0, 7)}`] : []),
    `- Domain: ${me.domains.join(', ')}`,
    ...(top ? [`- Education: ${degree(top)}, ${shortOrg(top.org)}${top.end ? `, ${top.end.getUTCFullYear()}` : ''}`] : []),
    ...me.highlights.map((h) => `- ${h.label}: ${h.value}${h.note ? ` (${h.note})` : ''}`),
    `- Stack: ${stack(me).join(', ')}`,
    `- Languages: ${me.languages.map((l) => `${l.name} (${l.level})`).join(', ')}`,
    ...(me.location ? [`- Location: ${me.location}`] : []),
    ...(me.openTo ? [`- Open to: ${me.openTo}`] : []),
    ...(me.hire?.roles.length ? [`- Roles sought: ${me.hire.roles.join(', ')}`] : []),
    ...(me.hire?.workMode ? [`- Work mode: ${me.hire.workMode}`] : []),
    ...(me.hire?.authorization ? [`- Work authorization: ${me.hire.authorization}`] : []),
    `- Contact: ${me.email}`,
  ];
}

const entry = (e: Entry) => [`### ${e.title}, ${e.org} (${month(e.start)} to ${month(e.end)})`, '', portable(e.summary.trim()), ...(e.link ? ['', `[${e.link.label}](${e.link.url})`] : []), ''].join('\n');

const expertiseLines = (me: Me) =>
  me.expertise.flatMap((x) => [
    `### ${x.title}`,
    '',
    x.summary,
    '',
    `- Stack: ${x.stack.join(', ')}`,
    ...(x.evidence.length ? [`- Evidence: ${x.evidence.map((l) => `[${l.label}](${absolute(l.url)})`).join(', ')}`] : []),
    '',
  ]);

const publicationLines = (me: Me) =>
  me.publications.map((p) => `- ${cite(p)}${p.project ? ` ([project page](${site.url}/projects/${p.project}.md))` : ''}`);

const item = (p: Page) => `- [${titleOf(p)}](${markdownUrl(p)}): ${excerpt(p, 200)}`;

/** /llms.txt: who this is, then a map of the site, in the llmstxt.org layout. */
export async function llmsIndex() {
  const { me } = await about();
  return [
    `# ${me.fullName}`,
    '',
    `> ${site.description}`,
    '',
    ...factLines(me),
    '',
    '## About',
    '',
    `- [Profile](${site.url}/index.md): Summary, expertise, selected projects and publications`,
    `- [Experience](${site.url}/experience.md): Work history, education, skills, languages and awards`,
    ...(me.publications.length ? [`- [Publications](${site.url}/publications.md): Peer-reviewed studies with their DOIs`] : []),
    ...(me.hire ? [`- [Work with me](${site.url}/work-with-me.md): Roles sought, engagements, work mode and how to get in touch`] : []),
    ...me.links.map((l) => `- [${l.label}](${l.url})`),
    '',
    '## Projects',
    '',
    `- [All projects](${site.url}/projects.md): Every project with its role, methods, tools and outcome`,
    ...(await allProjects()).map(item),
    '',
    '## Blog posts',
    '',
    ...(await allPosts()).map(item),
    '',
    '## Optional',
    '',
    `- [Everything in one file](${site.url}/llms-full.txt): The profile, work history and full text of every post and project`,
    `- [RSS feed](${site.url}/index.xml)`,
    '',
  ].join('\n');
}

/** /index.md: the home page as Markdown. */
export async function profileMarkdown() {
  const { profile, me } = await about();
  return [
    `# ${me.fullName}`,
    '',
    `> ${site.description}`,
    '',
    ...factLines(me),
    `- Web page: ${site.url}/`,
    ...me.links.map((l) => `- ${l.label}: ${l.url}`),
    '',
    '## Summary',
    '',
    (profile.body ?? '').trim(),
    '',
    '## Expertise',
    '',
    ...expertiseLines(me),
    '## Selected projects',
    '',
    ...(await allProjects()).map(item),
    '',
    ...(me.publications.length ? ['## Publications', '', ...publicationLines(me), ''] : []),
    '## More',
    '',
    `- [Experience](${site.url}/experience.md): Work history, education, skills, languages and awards`,
    `- [Everything in one file](${site.url}/llms-full.txt)`,
    '',
  ].join('\n');
}

const history = (me: Me) => [
  '## Work',
  '',
  ...me.work.map(entry),
  '## Education',
  '',
  ...me.education.map(entry),
  '## Skills',
  '',
  ...me.expertise.map((x) => `- ${x.title}: ${x.stack.join(', ')}`),
  '',
  '## Languages',
  '',
  ...me.languages.map((l) => `- ${l.name}: ${l.level}`),
  '',
  '## Awards',
  '',
  ...me.awards.map((a) => `- ${a.title}, ${a.awarder}. ${a.summary}`),
  '',
];

/** /experience.md: the experience page as Markdown. */
export async function experienceMarkdown() {
  const { me } = await about();
  return [`# Experience of ${me.fullName}`, '', `> ${site.description}`, '', `- Web page: ${site.url}/experience/`, ...(me.cv ? [`- CV (PDF): ${site.url}${me.cv}`] : []), '', ...history(me)].join('\n');
}

/** /publications.md: the publications page as Markdown. */
/** /work-with-me.md: what this person can be hired for, as Markdown. */
export async function hireMarkdown() {
  const { me } = await about();
  const projects = (await allProjects()).slice(0, 3);
  return [
    `# Work with ${me.fullName}`,
    '',
    `> ${site.hire.description}`,
    '',
    `- Web page: ${site.url}/work-with-me/`,
    ...factLines(me),
    ...(me.cv ? [`- CV (PDF): ${site.url}${me.cv}`] : []),
    ...me.links.map((l) => `- ${l.label}: ${l.url}`),
    '',
    ...(me.hire?.engagements.length ? ['## Open to', '', ...me.hire.engagements.map((e) => `- ${e}`), ''] : []),
    ...(me.hire?.roles.length ? ['## Roles', '', ...me.hire.roles.map((r) => `- ${r}`), ''] : []),
    '## What I can do for a team',
    '',
    ...expertiseLines(me),
    '## Selected work',
    '',
    ...projects.map(item),
    ...(me.publications.length ? [`- [Publications](${site.url}/publications.md): ${me.publications.length} peer-reviewed studies`] : []),
    `- [Experience](${site.url}/experience.md): Work history and education`,
    '',
  ].join('\n');
}

/** /projects.md: every project with its facts, as Markdown. */
export async function projectsMarkdown() {
  const { me } = await about();
  const projects = await allProjects();
  return [
    `# Projects of ${me.fullName}`,
    '',
    `> ${site.projects.intro}`,
    '',
    `- Web page: ${site.url}/projects/`,
    '',
    ...projects.flatMap((p) => [
      `## ${titleOf(p)}`,
      '',
      excerpt(p, 320),
      '',
      `- Full text: ${markdownUrl(p)}`,
      `- Web page: ${pageUrl(p)}`,
      `- Date: ${iso(p.data.date)}`,
      ...projectFacts(me, p),
      ...(p.data.link ? [`- Source: ${p.data.link}`] : []),
      ...(p.data.tags.length ? [`- Topics: ${p.data.tags.join(', ')}`] : []),
      '',
    ]),
  ].join('\n');
}

export async function publicationsMarkdown() {
  const { me } = await about();
  return [`# Publications of ${me.fullName}`, '', `> Peer-reviewed studies by ${me.fullName}, ${me.role.toLowerCase()}.`, '', `- Web page: ${site.url}/publications/`, '', ...publicationLines(me), ''].join('\n');
}

/** /llms-full.txt: the profile and every post and project in one Markdown file. */
export async function llmsFull() {
  const { profile, me } = await about();
  const parts = [
    `# ${me.fullName}`,
    '',
    `> ${site.description}`,
    '',
    ...factLines(me),
    `- Web site: ${site.url}/`,
    ...me.links.map((l) => `- ${l.label}: ${l.url}`),
    '',
    (profile.body ?? '').trim(),
    '',
    '## Expertise',
    '',
    ...expertiseLines(me),
    ...history(me),
    ...(me.publications.length ? ['## Publications', '', ...publicationLines(me), ''] : []),
    '## Blog posts',
    '',
  ];
  for (const p of await allPosts()) parts.push(await asMarkdown(p, 3));
  parts.push('## Projects', '');
  for (const p of await allProjects()) parts.push(await asMarkdown(p, 3));
  return parts.join('\n');
}
