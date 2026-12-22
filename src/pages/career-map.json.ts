import type { APIRoute } from 'astro';
import { career } from '../lib/career';
import { getProfile } from '../lib/content';

export const GET: APIRoute = async () => Response.json(career((await getProfile()).data));
