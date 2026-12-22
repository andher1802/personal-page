import type { APIRoute } from 'astro';
import { allProjects } from '../../lib/content';
import { projectMap } from '../../lib/geo';

export async function getStaticPaths() {
  return (await allProjects()).flatMap((p) => (p.data.map ? [{ params: { id: p.id }, props: { map: p.data.map } }] : []));
}
export const GET: APIRoute = ({ props }) => {
  const { legend, rows, ...data } = projectMap(props.map);
  return Response.json(data);
};
