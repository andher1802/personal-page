import type { APIRoute } from 'astro';
import { profileMarkdown } from '../lib/plain';
/** A Markdown copy of the page, for AI agents. */
export const GET: APIRoute = async () => new Response(await profileMarkdown(), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
