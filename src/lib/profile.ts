/** Facts worked out from the profile, shared by the pages, the schema.org data and the Markdown copies. */
import type { CollectionEntry } from 'astro:content';
import type { Entry, Publication } from '../content.config';
import { site } from '../site.config';

type Me = CollectionEntry<'profile'>['data'];

export const shortOrg = (org: string) => org.split(',')[0];
export const currentJob = (me: Me) => me.work.find((w) => !w.end);
/** "Ph.D. Geoinformatics (Health AI Focus)" -> "Ph.D. Geoinformatics" */
export const degree = (e: Entry) => e.title.replace(/\s*\(.*\)$/, '');
/** Every skill named under `expertise`, once. */
export const stack = (me: Me) => [...new Set(me.expertise.flatMap((e) => e.stack))];
export const knowsAbout = (me: Me) => [...new Set([...me.domains, ...stack(me)])];
/** Links that start at the site root get the full address. */
export const absolute = (url: string) => (url.startsWith('/') ? site.url + url : url);

const since = (d: Date) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' });

/** The fact sheet under the name on the home page: current job, highest degree, the profile's highlights, languages. */
export function facts(me: Me) {
  const job = currentJob(me);
  const top = me.education[0];
  const city = me.location?.split(',')[0] ?? job?.place;
  return [
    ...(job ? [{ label: 'Now', value: `${job.title} at ${shortOrg(job.org)}`, note: `${city ? `${city}, ` : ''}since ${since(job.start)}`, url: '/experience/' }] : []),
    ...(top ? [{ label: /^ph\.?d/i.test(top.title) ? 'Doctorate' : 'Education', value: degree(top), note: `${shortOrg(top.org)}${top.end ? `, ${top.end.getUTCFullYear()}` : ''}`, url: '/experience/#education' }] : []),
    ...me.highlights,
    { label: 'Languages', value: me.languages.map((l) => l.name).join(', '), note: me.languages.map((l) => l.level).join(', '), url: undefined },
  ] as { label: string; value: string; note?: string; url?: string }[];
}

/* ---------- publications ---------- */

export const doiUrl = (p: Publication) => (p.doi ? `https://doi.org/${p.doi}` : p.url);
/** "Sci Rep 10, 4341 (2020)", or the journal and year when no citation is given. */
export const reference = (p: Publication) => p.citation ?? `${p.journal}, ${p.year}`;
export const publicationOf = (me: Me, projectId: string) => me.publications.find((p) => p.project === projectId);

/** schema.org data for one study; its address is the DOI, so every page that mentions it points at the same thing. */
export const scholarlyArticle = (p: Publication) => ({
  '@type': 'ScholarlyArticle',
  '@id': doiUrl(p),
  headline: p.title,
  name: p.title,
  author: { '@id': `${site.url}/#person` },
  isPartOf: { '@type': 'Periodical', name: p.journal },
  datePublished: p.date ? p.date.toISOString().slice(0, 10) : String(p.year),
  url: p.url,
  sameAs: doiUrl(p),
  ...(p.doi && { identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: p.doi } }),
  ...(p.project && { subjectOf: { '@id': `${site.url}/projects/${p.project}/` } }),
});
