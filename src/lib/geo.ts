import { geoCircle } from 'd3-geo';
import { feature } from 'topojson-client';
import type { CollectionEntry } from 'astro:content';
import usStates from 'us-atlas/states-10m.json';
import world from 'world-atlas/countries-50m.json';

type LonLat = [number, number];
type Ring = LonLat[];
type Polygon = Ring[];
type MapSpec = NonNullable<CollectionEntry<'projects'>['data']['map']>;
type Layer = MapSpec['layers'][number];

const byName = (topology: any, object: string) =>
  new Map<string, any>(
    (feature(topology, topology.objects[object]) as any).features.map((f: any) => [f.properties.name, f.geometry]),
  );
const boundaries = { states: byName(usStates, 'states'), countries: byName(world, 'countries') };

function lookup(kind: 'states' | 'countries', name: string): Polygon[] {
  const geometry = boundaries[kind].get(name);
  if (!geometry) throw new Error(`Project map: no boundary called "${name}" in ${kind}`);
  return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
}

function polygonsOf(layer: Layer): Polygon[] {
  const out: Polygon[] = [];
  for (const name of layer.states ?? []) out.push(...lookup('states', name));
  for (const name of layer.countries ?? []) out.push(...lookup('countries', name));
  if (layer.polygon) out.push([[...layer.polygon, layer.polygon[0]]]);
  if (layer.at && layer.radiusKm) {
    const degrees = (layer.radiusKm / 6371) * (180 / Math.PI);
    out.push(geoCircle().center(layer.at).radius(degrees).precision(5)().coordinates as Polygon);
  }
  return out;
}

/** Douglas-Peucker: drop points that move the outline by less than `tolerance` degrees. */
function simplify(ring: Ring, tolerance: number): Ring {
  const keep = new Uint8Array(ring.length);
  keep[0] = keep[ring.length - 1] = 1;
  const stack: [number, number][] = [[0, ring.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = ring[a];
    const dx = ring[b][0] - ax;
    const dy = ring[b][1] - ay;
    const length = Math.hypot(dx, dy) || 1;
    let far = -1;
    let most = tolerance;
    for (let i = a + 1; i < b; i++) {
      const d = dx || dy ? Math.abs(dy * (ring[i][0] - ax) - dx * (ring[i][1] - ay)) / length : Math.hypot(ring[i][0] - ax, ring[i][1] - ay);
      if (d > most) [far, most] = [i, d];
    }
    if (far > 0) {
      keep[far] = 1;
      stack.push([a, far], [far, b]);
    }
  }
  return ring.filter((_, i) => keep[i]).map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]);
}

/** Everything the browser needs to draw one project's map, plus the legend and list shown beside it. */
export function projectMap(spec: MapSpec) {
  const drawn = spec.layers.map((layer) => ({ layer, polygons: polygonsOf(layer) }));
  const all = drawn.flatMap(({ layer, polygons }) => [...polygons.flat(2), ...(layer.at ? [layer.at] : [])]);
  const lons = all.map((p) => p[0]);
  const lats = all.map((p) => p[1]);
  const [w, e, s, n] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)];
  const span = Math.max(e - w, n - s, 0.05);
  const margin = span * 0.03;

  const values = spec.layers.flatMap((l) => (l.value === undefined ? [] : [l.value]));
  const top = Math.max(...values);
  const tallest = span * 111_000 * spec.relief;

  const features = drawn.flatMap(({ layer, polygons }) =>
    polygons.flatMap((polygon) => {
      const coordinates = polygon.map((ring) => simplify(ring, span / 1200)).filter((ring) => ring.length >= 4);
      if (!coordinates.length) return [];
      const share = layer.value === undefined ? undefined : layer.value / top;
      return [{
        type: 'Feature' as const,
        properties: {
          name: layer.name,
          label: layer.label ?? '',
          ...(share === undefined ? {} : { t: +share.toFixed(3), h: Math.round(share * tallest) }),
        },
        geometry: { type: 'Polygon' as const, coordinates },
      }];
    }),
  );

  const markers = drawn
    .filter(({ layer }) => layer.marker && (layer.label || (layer.at && !layer.radiusKm)))
    .map(({ layer, polygons }) => {
      const ring = polygons.flat().sort((a, b) => b.length - a.length)[0] ?? [];
      const middle: LonLat = [
        ring.reduce((sum, p) => sum + p[0], 0) / (ring.length || 1),
        ring.reduce((sum, p) => sum + p[1], 0) / (ring.length || 1),
      ];
      return { at: layer.at ?? middle, name: layer.name, label: layer.label ?? '', side: layer.side };
    });

  return {
    kind: 'project' as const,
    bounds: [w - margin, s - margin, e + margin, n + margin].map((v) => +v.toFixed(3)) as [number, number, number, number],
    pitch: spec.pitch,
    bearing: spec.bearing,
    shapes: { type: 'FeatureCollection' as const, features },
    markers,
    legend: values.length > 1 ? { unit: spec.unit ?? '', low: Math.min(...values), high: top } : undefined,
    rows: spec.layers.filter((l) => l.label || l.value !== undefined).map((l) => ({ name: l.name, label: l.label ?? String(l.value) })),
  };
}
export type ProjectMapData = ReturnType<typeof projectMap>;
