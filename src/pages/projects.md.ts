import type { APIRoute } from 'astro';
import { projectsMarkdown } from '../lib/plain';
/** A Markdown copy of the page, for AI agents. */
export const GET: APIRoute = async () => new Response(await projectsMarkdown(), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
