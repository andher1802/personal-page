import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { allPosts } from '../../lib/content';
import { coverSvg, flatten, type CoverKind } from '../../lib/covers';

/** Link-preview pictures (1200 by 630) of the drawn blog covers. */
export async function getStaticPaths() {
  return (await allPosts()).flatMap((p) => (p.data.cover ? [{ params: { id: p.id }, props: { kind: p.data.cover } }] : []));
}
export const GET: APIRoute = async ({ props, params }) => {
  const svg = flatten(coverSvg(props.kind as CoverKind, params.id ?? ''));
  const png = await sharp(Buffer.from(svg)).resize(1200, 630).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
