import { geoContains, geoEqualEarth, geoInterpolate, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import type { Entry } from '../content.config';

type LonLat = [number, number];
interface Box { x0: number; y0: number; x1: number; y1: number }

const land = feature(land110 as never, (land110 as any).objects.land) as any;
const YEAR = 365.25 * 864e5;

/** Years at each place; a job and a degree held at the same time count once. */
export function yearsByPlace(entries: Entry[]) {
  const spans = new Map<string, [number, number][]>();
  for (const e of entries) {
    if (!e.place) continue;
    spans.set(e.place, [...(spans.get(e.place) ?? []), [+e.start, +(e.end ?? new Date())]]);
  }
  return new Map(
    [...spans].map(([place, list]) => {
      let total = 0;
      let reach = -Infinity;
      for (const [a, b] of list.sort((p, q) => p[0] - q[0])) {
        total += Math.max(0, b - Math.max(a, reach));
        reach = Math.max(reach, b);
      }
      return [place, total / YEAR];
    }),
  );
}

export function careerMap(
  entries: Entry[],
  places: Record<string, LonLat>,
  { width, height, hex, font, pad }: { width: number; height: number; hex: number; font: number; pad: [number, number, number, number] },
) {
  for (const e of entries)
    if (e.place && !places[e.place]) throw new Error(`Add coordinates for "${e.place}" under places in the profile`);

  const years = yearsByPlace(entries);
  const route = [...entries]
    .filter((e) => e.place)
    .sort((a, b) => +a.start - +b.start)
    .map((e) => e.place!)
    .filter((p, i, all) => p !== all[i - 1]);

  const points = [...years.keys()].map((p) => places[p]);
  const lons = points.map((p) => p[0]);
  const [top, right, bottom, left] = pad;
  const projection = geoEqualEarth()
    .rotate([-(Math.min(...lons) + Math.max(...lons)) / 2, 0])
    .fitExtent([[left, top], [width - right, height - bottom]], { type: 'MultiPoint', coordinates: points });

  const stops = [...years].map(([name, y]) => {
    const [x, yy] = projection(places[name])!;
    return { name, years: y, x, y: yy };
  });

  // Hexagon grid: land cells only, shaded by a kernel density of years spent nearby.
  const w = Math.sqrt(3) * hex;
  const r = hex * 0.88;
  const rx = (Math.sqrt(3) / 2) * r;
  const n = (v: number) => +v.toFixed(1);
  const shape = `l${n(rx)} ${n(r / 2)}v${n(r)}l${n(-rx)} ${n(r / 2)}l${n(-rx)} ${n(-r / 2)}v${n(-r)}z`;
  const classes = ['', '', '', '', ''];
  const sigma = hex * 3.2;
  const peak = Math.max(...stops.map((s) => s.years));
  for (let row = 0; row * 1.5 * hex < height + hex; row++) {
    for (let col = 0; col * w < width + w; col++) {
      const x = col * w + (row % 2 ? w / 2 : 0);
      const y = row * 1.5 * hex;
      const at = projection.invert!([x, y]);
      if (!at || !geoContains(land, at)) continue;
      const heat = stops.reduce((sum, s) => sum + s.years * Math.exp(-((s.x - x) ** 2 + (s.y - y) ** 2) / (2 * sigma ** 2)), 0) / peak;
      const k = heat > 0.62 ? 4 : heat > 0.34 ? 3 : heat > 0.15 ? 2 : heat > 0.05 ? 1 : 0;
      classes[k] += `M${n(x)} ${n(y - r)}${shape}`;
    }
  }

  const path = geoPath(projection).digits(1);
  const drawn = new Set<string>();
  const legs = route.slice(1).flatMap((to, i) => {
    const pair = [route[i], to].sort().join('|');
    if (drawn.has(pair)) return []; // went back the same way: draw it once
    drawn.add(pair);
    const between = geoInterpolate(places[route[i]], places[to]);
    return path({ type: 'LineString', coordinates: Array.from({ length: 25 }, (_, k) => between(k / 24)) }) ?? '';
  });

  // Greedy label placement: nearest free position around each point.
  const taken: Box[] = stops.map((s) => ({ x0: s.x - 6, y0: s.y - 6, x1: s.x + 6, y1: s.y + 6 }));
  const hits = (b: Box) =>
    b.x0 < 4 || b.y0 < 4 || b.x1 > width - 4 || b.y1 > height - 4 ||
    taken.some((t) => b.x0 < t.x1 && b.x1 > t.x0 && b.y0 < t.y1 && b.y1 > t.y0);
  const labels = [...stops]
    .sort((a, b) => b.years - a.years)
    .flatMap((s) => {
      const tw = s.name.length * font * 0.58;
      for (const d of [12, 26, 42, 60])
        for (const [dx, dy] of [[1, 0], [-1, 0], [0.7, -0.8], [-0.7, -0.8], [0.7, 0.8], [-0.7, 0.8], [0, -1], [0, 1]]) {
          const x = s.x + dx * d;
          const y = s.y + dy * d;
          const x0 = dx > 0 ? x : dx < 0 ? x - tw : x - tw / 2;
          const box = { x0: x0 - 3, y0: y - font * 0.6, x1: x0 + tw + 3, y1: y + font * 0.6 };
          if (hits(box)) continue;
          taken.push(box);
          return [{ ...s, tx: n(x), ty: n(y), anchor: dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle', leader: d > 12 }];
        }
      return [];
    });

  return { classes, legs, stops, labels, route };
}
