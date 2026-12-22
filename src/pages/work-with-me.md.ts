import type { APIRoute } from 'astro';
import { hireMarkdown } from '../lib/plain';
/** A Markdown copy of the page, for AI agents. */
export const GET: APIRoute = async () => new Response(await hireMarkdown(), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
