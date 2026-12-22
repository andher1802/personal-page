import type { APIRoute } from 'astro';
import { allProjects } from '../../lib/content';
import { asMarkdown } from '../../lib/plain';

/** A Markdown copy of every page here, for AI agents: /projects/<name>.md */
export async function getStaticPaths() {
  return (await allProjects()).map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}
export const GET: APIRoute = async ({ props }) =>
  new Response(await asMarkdown(props.entry), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
