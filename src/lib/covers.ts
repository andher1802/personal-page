/**
 * Blog covers, drawn as SVG from the palette. A post picks one with `cover:` in its front matter.
 * They use the map colours (see src/styles/palettes.css), so they follow the palette on the page.
 */
import { geoEqualEarth, geoMercator, geoPath, type GeoProjection } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';

export const COVERS = ['sigmoid', 'odds', 'pipeline', 'graph', 'layers', 'polygon', 'cluster', 'footprints'] as const;
export type CoverKind = (typeof COVERS)[number];

export const coverAlt: Record<CoverKind, string> = {
  sigmoid: 'An S-shaped logistic curve between 0 and 1, with a straight regression line overshooting both limits',
  odds: 'Five fitted curves of purchase probability rising with age, one per salary level',
  pipeline: 'Rows of a table connected by lines to points on a world map',
  graph: 'A world map with arcs from one hub to cities around it',
  layers: 'Three stacked map layers: land outlines, a raster grid and a point network',
  polygon: 'Scattered shapes grouped inside nested bounding boxes, as in a spatial index',
  cluster: 'Three honeycomb groups of cells linked to a control node above them',
  footprints: 'A street grid of building footprints, some highlighted with their bounding boxes',
};

const W = 1200;
const H = 630;
const field = 'var(--field)';
const landC = 'var(--map-land)';
const road = 'var(--map-road)';
const line = 'var(--map-line)';
const label = 'var(--map-label)';
const accent = 'var(--map-accent)';
const heat = ['var(--heat-1)', 'var(--heat-2)', 'var(--heat-3)', 'var(--heat-4)'];

/** The default palette as plain colours, for the link-preview images (they cannot read CSS variables). */
const FLAT: Record<string, string> = {
  '--field': '#070b10', '--map-land': '#131c26', '--map-road': '#1f2c3a', '--map-line': '#35495c',
  '--map-label': '#8ea3b5', '--map-accent': '#5fd4e6',
  '--heat-1': '#5a2a8a', '--heat-2': '#c2407a', '--heat-3': '#f97b5d', '--heat-4': '#fde0a0',
};
export const flatten = (svg: string) => svg.replace(/var\((--[a-z0-9-]+)\)/g, (_, name: string) => FLAT[name] ?? '#000');

const n = (x: number) => Math.round(x * 10) / 10;
const pts = (p: number[][]) => p.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');

/** A small repeatable random generator, so a cover looks the same on every build. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Style = { fill?: string; stroke?: string; width?: number; opacity?: number; dash?: string; cap?: boolean };
const st = ({ fill = 'none', stroke, width = 1, opacity, dash, cap }: Style) =>
  `style="fill:${fill}` +
  (stroke ? `;stroke:${stroke};stroke-width:${width}` : '') +
  (opacity === undefined ? '' : `;opacity:${opacity}`) +
  (dash ? `;stroke-dasharray:${dash}` : '') +
  (cap ? ';stroke-linecap:round;stroke-linejoin:round' : '') +
  '"';

const land = feature(land110 as any, (land110 as any).objects.land) as any;

/** The world's land as a light path: points closer together than `step` pixels are merged, specks dropped. */
function landPath(projection: GeoProjection, step = 2.4) {
  let d = '';
  const polygons: number[][][][] = land.features.flatMap((f: any) =>
    f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates,
  );
  for (const polygon of polygons)
    for (const ring of polygon) {
      const kept: number[][] = [];
      for (const lonLat of ring) {
        const p = projection(lonLat as [number, number]);
        const last = kept[kept.length - 1];
        if (p && (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= step)) kept.push(p);
      }
      if (kept.length >= 5) d += 'M' + kept.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L') + 'Z';
    }
  return d;
}

function graticule() {
  let d = '';
  for (let x = 60; x < W; x += 90) d += `M${x} 0V${H}`;
  for (let y = 45; y < H; y += 90) d += `M0 ${y}H${W}`;
  return `<path d="${d}" ${st({ stroke: line, opacity: 0.3 })}/>`;
}

const cities: [string, number, number][] = [
  ['Berlin', 13.4, 52.52], ['Enschede', 6.89, 52.22], ['Pittsburgh', -79.99, 40.44], ['Cincinnati', -84.51, 39.1],
  ['Tokyo', 139.69, 35.68], ['Cairo', 31.24, 30.04], ['Mexico City', -99.13, 19.43], ['Mumbai', 72.88, 19.08],
  ['Lagos', 3.38, 6.52], ['Bogotá', -74.08, 4.61], ['Nairobi', 36.82, -1.29], ['Jakarta', 106.85, -6.21],
  ['São Paulo', -46.63, -23.55], ['Sydney', 151.21, -33.87],
];

const draw: Record<CoverKind, (g: string) => string> = {
  /** Theory post: the logistic curve stays between 0 and 1; a straight line does not. */
  sigmoid(g) {
    const rand = random(7);
    const x = (t: number) => 90 + ((t + 6) / 12) * 1020;
    const y = (p: number) => 505 - p * 380;
    const curve: number[][] = [];
    for (let t = -6; t <= 6.001; t += 0.15) curve.push([x(t), y(1 / (1 + Math.exp(-t)))]);
    let dots = '';
    for (let i = 0; i < 80; i++) {
      const t = -5.6 + rand() * 11.2;
      const one = rand() < 1 / (1 + Math.exp(-1.2 * t));
      const cy = one ? y(1) - 16 - rand() * 46 : y(0) + 16 + rand() * 46;
      dots += `<circle cx="${n(x(t))}" cy="${n(cy)}" r="5" ${st({ fill: one ? heat[3] : heat[1], opacity: 0.85 })}/>`;
    }
    return (
      `<path d="M90 ${y(0)}H1110M90 ${y(1)}H1110" ${st({ stroke: label, opacity: 0.7 })}/>` +
      `<path d="M90 ${y(0.5)}H1110" ${st({ stroke: label, opacity: 0.5, dash: '4 8' })}/>` +
      `<path d="M${x(-6)} ${y(-0.22)}L${x(6)} ${y(1.22)}" ${st({ stroke: accent, width: 2, opacity: 0.75, dash: '10 8' })}/>` +
      dots +
      `<polyline points="${pts(curve)}" ${st({ stroke: `url(#${g})`, width: 20, opacity: 0.16, cap: true })}/>` +
      `<polyline points="${pts(curve)}" ${st({ stroke: `url(#${g})`, width: 6, cap: true })}/>`
    );
  },

  /** R post: the fitted model itself, P(purchase) by age for the five salary quantiles in the data. */
  odds() {
    const x = (age: number) => 90 + ((age - 18) / 42) * 1020;
    const y = (p: number) => 520 - p * 410;
    const salaries = [15000, 43000, 70000, 88000, 150000];
    const colours = [heat[0], heat[1], heat[2], heat[3], accent];
    let out =
      `<path d="M90 ${y(0)}H1110M90 ${y(1)}H1110" ${st({ stroke: label, opacity: 0.7 })}/>` +
      `<path d="M90 ${y(0.5)}H1110" ${st({ stroke: label, opacity: 0.5, dash: '4 8' })}/>`;
    let ticks = '';
    for (let age = 18; age <= 60; age++) ticks += `M${n(x(age))} ${y(0) + 10}v${age % 6 === 0 ? 22 : 10}`;
    out += `<path d="${ticks}" ${st({ stroke: label, opacity: 0.6 })}/>`;
    salaries.forEach((salary, i) => {
      const logit = (age: number) => -12.78 + 0.237 * age + 3.644e-5 * salary;
      const curve: number[][] = [];
      for (let age = 18; age <= 60.001; age += 0.5) curve.push([x(age), y(1 / (1 + Math.exp(-logit(age))))]);
      const half = (12.78 - 3.644e-5 * salary) / 0.237; // the age at which the odds are even
      out +=
        `<polyline points="${pts(curve)}" ${st({ stroke: colours[i], width: 14, opacity: 0.12, cap: true })}/>` +
        `<polyline points="${pts(curve)}" ${st({ stroke: colours[i], width: 4.5, cap: true })}/>` +
        `<path d="M${n(x(half))} ${y(0.5)}V${y(0)}" ${st({ stroke: colours[i], opacity: 0.55, dash: '3 6' })}/>` +
        `<circle cx="${n(x(half))}" cy="${y(0.5)}" r="7" ${st({ fill: field, stroke: colours[i], width: 3 })}/>`;
    });
    return out;
  },

  /** ETL post: rows of a CSV become points in PostGIS. */
  pipeline(g) {
    const projection = geoEqualEarth().fitExtent([[520, 95], [1160, 535]], { type: 'Sphere' } as any);
    const rows = [...cities].sort((a, b) => b[2] - a[2]);
    let table = '';
    let flows = '';
    let points = '';
    rows.forEach(([, lon, lat], i) => {
      const top = 112 + i * 29.5;
      const [px, py] = projection([lon, lat]) as [number, number];
      table +=
        `<rect x="60" y="${n(top)}" width="52" height="15" rx="2" ${st({ fill: road })}/>` +
        `<rect x="120" y="${n(top)}" width="${96 + ((i * 37) % 44)}" height="15" rx="2" ${st({ fill: road })}/>` +
        `<rect x="268" y="${n(top)}" width="62" height="15" rx="2" ${st({ fill: accent, opacity: 0.55 })}/>` +
        `<rect x="338" y="${n(top)}" width="62" height="15" rx="2" ${st({ fill: accent, opacity: 0.55 })}/>`;
      const y0 = top + 7.5;
      flows += `<path d="M406 ${n(y0)}C${n(406 + (px - 406) * 0.45)} ${n(y0)} ${n(406 + (px - 406) * 0.55)} ${n(py)} ${n(px)} ${n(py)}" ${st({ stroke: `url(#${g})`, width: 1.6, opacity: 0.75 })}/>`;
      points +=
        `<circle cx="${n(px)}" cy="${n(py)}" r="11" ${st({ fill: heat[3], opacity: 0.18 })}/>` +
        `<circle cx="${n(px)}" cy="${n(py)}" r="4.5" ${st({ fill: heat[3] })}/>`;
    });
    return (
      `<path d="M60 96H400" ${st({ stroke: label, opacity: 0.7, width: 2 })}/>` +
      table +
      `<path d="${landPath(projection)}" ${st({ fill: landC, stroke: line })}/>` +
      flows +
      points
    );
  },

  /** API post: one service answering requests from everywhere. */
  graph(g) {
    const projection = geoEqualEarth().fitExtent([[40, 40], [1160, 590]], { type: 'Sphere' } as any);
    const [hx, hy] = projection([13.4, 52.52]) as [number, number];
    let arcs = '';
    let points = '';
    for (const [name, lon, lat] of cities) {
      if (name === 'Berlin') continue;
      const [px, py] = projection([lon, lat]) as [number, number];
      const lift = Math.hypot(px - hx, py - hy) * 0.28;
      arcs += `<path d="M${n(hx)} ${n(hy)}Q${n((hx + px) / 2)} ${n((hy + py) / 2 - lift)} ${n(px)} ${n(py)}" ${st({ stroke: `url(#${g})`, width: 2, opacity: 0.85, cap: true })}/>`;
      points +=
        `<circle cx="${n(px)}" cy="${n(py)}" r="12" ${st({ fill: heat[2], opacity: 0.16 })}/>` +
        `<circle cx="${n(px)}" cy="${n(py)}" r="4.5" ${st({ fill: heat[3] })}/>`;
    }
    return (
      `<path d="${landPath(projection)}" ${st({ fill: landC, stroke: line })}/>` +
      arcs +
      points +
      `<circle cx="${n(hx)}" cy="${n(hy)}" r="30" ${st({ stroke: accent, opacity: 0.35 })}/>` +
      `<circle cx="${n(hx)}" cy="${n(hy)}" r="18" ${st({ stroke: accent, opacity: 0.6 })}/>` +
      `<circle cx="${n(hx)}" cy="${n(hy)}" r="7" ${st({ fill: accent })}/>`
    );
  },

  /** Series intro: the same place as vector, raster and network layers, stacked. */
  layers() {
    const S = 330;
    const rand = random(21);
    const plane = (cy: number, body: string) =>
      `<g transform="matrix(0.866 0.5 -0.866 0.5 600 ${cy})"><rect width="${S}" height="${S}" ${st({ fill: field, opacity: 0.86 })}/>${body}<rect width="${S}" height="${S}" ${st({ stroke: label, width: 1.5, opacity: 0.8 })}/></g>`;
    const europe = geoMercator()
      .fitExtent([[0, 0], [S, S]], { type: 'MultiPoint', coordinates: [[-11, 35], [31, 61]] } as any)
      .clipExtent([[0, 0], [S, S]]);
    let cells = '';
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 11; j++) {
        const v = (Math.sin(i * 0.62 + 0.4) + Math.cos(j * 0.55 - i * 0.2) + Math.sin((i + j) * 0.33)) / 3;
        const k = Math.max(0, Math.min(3, Math.floor((v + 0.75) * 2.7)));
        cells += `<rect x="${i * 30 + 1}" y="${j * 30 + 1}" width="28" height="28" ${st({ fill: heat[k], opacity: 0.35 + k * 0.18 })}/>`;
      }
    const nodes = Array.from({ length: 16 }, () => [24 + rand() * (S - 48), 24 + rand() * (S - 48)]);
    let links = '';
    nodes.forEach((a, i) => {
      const near = nodes
        .map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j])
        .sort((p, q) => p[0] - q[0])
        .slice(1, 3);
      for (const [, j] of near) if (j > i) links += `M${n(a[0])} ${n(a[1])}L${n(nodes[j][0])} ${n(nodes[j][1])}`;
    });
    const dots = nodes.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="6" ${st({ fill: heat[3] })}/>`).join('');
    const tops = [280, 150, 20];
    let posts = '';
    for (const [dx, dy] of [[-0.866 * S, 0.5 * S], [0.866 * S, 0.5 * S], [0, S]])
      posts += `M${n(600 + dx)} ${n(tops[2] + dy)}V${n(tops[0] + dy)}`;
    return (
      plane(tops[0], `<path d="${geoPath(europe).digits(0)(land) ?? ''}" ${st({ fill: road, stroke: label, opacity: 0.9 })}/>`) +
      plane(tops[1], cells) +
      plane(tops[2], `<path d="${links}" ${st({ stroke: accent, width: 2, opacity: 0.8 })}/>${dots}`) +
      `<path d="${posts}" ${st({ stroke: label, opacity: 0.6, dash: '3 7' })}/>`
    );
  },

  /** CRUD post: geometries in PostGIS under a GiST index, which groups them in nested bounding boxes. */
  polygon() {
    const rand = random(5);
    const groups = [[90, 70, 430, 220], [590, 60, 520, 210], [120, 350, 380, 220], [570, 330, 540, 240]];
    let shapes = '';
    let leaves = '';
    let branches = '';
    const all = [W, H, 0, 0];
    const grow = (box: number[], x0: number, y0: number, x1: number, y1: number) => {
      box[0] = Math.min(box[0], x0); box[1] = Math.min(box[1], y0); box[2] = Math.max(box[2], x1); box[3] = Math.max(box[3], y1);
    };
    const rect = (b: number[], pad: number, style: Style) =>
      `<rect x="${n(b[0] - pad)}" y="${n(b[1] - pad)}" width="${n(b[2] - b[0] + 2 * pad)}" height="${n(b[3] - b[1] + 2 * pad)}" rx="3" ${st(style)}/>`;
    groups.forEach(([gx, gy, gw, gh], gi) => {
      const branch = [W, H, 0, 0];
      const count = 2 + (gi % 2);
      for (let l = 0; l < count; l++) {
        const leaf = [W, H, 0, 0];
        const lx = gx + (gw / count) * l;
        for (let s = 0; s < 3 + Math.floor(rand() * 3); s++) {
          const cx = lx + 30 + rand() * (gw / count - 70);
          const cy = gy + 30 + rand() * (gh - 60);
          const r = 13 + rand() * 20;
          const corners = 5 + Math.floor(rand() * 3);
          const ring = Array.from({ length: corners }, (_, k) => {
            const a = (k / corners) * Math.PI * 2 + rand() * 0.5;
            const d = r * (0.65 + rand() * 0.45);
            return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
          });
          for (const [x, y] of ring) grow(leaf, x, y, x, y);
          shapes += `<polygon points="${pts(ring)}" ${st({ fill: heat[3], stroke: heat[3], width: 1.5, opacity: 0.85 })} fill-opacity="0.3"/>`;
        }
        leaves += rect(leaf, 9, { stroke: heat[2], width: 1.5, dash: '6 5' });
        grow(branch, leaf[0] - 9, leaf[1] - 9, leaf[2] + 9, leaf[3] + 9);
      }
      branches += rect(branch, 11, { stroke: heat[1], width: 2.5 });
      grow(all, branch[0] - 11, branch[1] - 11, branch[2] + 11, branch[3] + 11);
    });
    return rect(all, 14, { stroke: accent, width: 1.5, opacity: 0.8 }) + branches + leaves + shapes;
  },

  /** Kubernetes post: pods on three nodes, run from a control plane. */
  cluster() {
    const rand = random(11);
    const R = 31;
    const hex = (cx: number, cy: number, r: number, style: Style) =>
      `<polygon points="${pts(Array.from({ length: 6 }, (_, k) => [cx + r * Math.cos((Math.PI / 180) * (60 * k + 30)), cy + r * Math.sin((Math.PI / 180) * (60 * k + 30))]))}" ${st(style)}/>`;
    const control = [600, 78];
    let out = '';
    let cells = '';
    for (const [cx, cy] of [[235, 372], [600, 392], [965, 372]]) {
      out +=
        `<path d="M${control[0]} ${control[1]}C${control[0]} ${n((control[1] + cy) / 2 - 40)} ${cx} ${n((control[1] + cy) / 2 - 80)} ${cx} ${cy - 128}" ${st({ stroke: accent, width: 2, opacity: 0.7 })}/>` +
        `<circle cx="${cx}" cy="${cy - 128}" r="5" ${st({ fill: accent })}/>`;
      cells += hex(cx, cy, R * 4.75, { fill: field, stroke: line, width: 1.5, opacity: 0.95 }).replace('<polygon', `<polygon transform="rotate(30 ${cx} ${cy})"`);
      for (let q = -2; q <= 2; q++)
        for (let r = -2; r <= 2; r++) {
          if (Math.abs(q + r) > 2) continue;
          const x = cx + R * Math.sqrt(3) * (q + r / 2);
          const y = cy + R * 1.5 * r;
          const roll = rand();
          const k = roll < 0.34 ? -1 : roll < 0.52 ? 1 : roll < 0.8 ? 2 : 3;
          cells += hex(x, y, R - 3, k < 0 ? { fill: landC, stroke: line } : { fill: heat[k], opacity: 0.92 });
        }
    }
    return (
      out +
      cells +
      hex(control[0], control[1], 44, { stroke: accent, opacity: 0.4 }) +
      hex(control[0], control[1], 30, { fill: accent })
    );
  },

  /** DuckDB and dbt post: building footprints, with the bounding boxes the dbt model computes. */
  footprints() {
    const rand = random(3);
    const turn = (-14 * Math.PI) / 180;
    const spin = ([x, y]: number[]) => [
      600 + (x - 600) * Math.cos(turn) - (y - 315) * Math.sin(turn),
      315 + (x - 600) * Math.sin(turn) + (y - 315) * Math.cos(turn),
    ];
    let plain = '';
    let lit = '';
    let boxes = '';
    for (let bx = -140; bx < 1340; bx += 236)
      for (let by = -150; by < 780; by += 176) {
        for (const row of [0, 1]) {
          let x = bx;
          while (x < bx + 206 - 40) {
            const w = Math.min(44 + rand() * 50, bx + 206 - x);
            const depth = 44 + rand() * 22;
            const y = row === 0 ? by : by + 146 - depth;
            const ring = [[x, y], [x + w, y], [x + w, y + depth], [x, y + depth]].map(spin);
            const xs = ring.map((p) => p[0]);
            const ys = ring.map((p) => p[1]);
            x += w + 7;
            if (Math.max(...xs) < 0 || Math.min(...xs) > W || Math.max(...ys) < 0 || Math.min(...ys) > H) continue;
            const roll = rand();
            if (roll > 0.17) {
              plain += `<polygon points="${pts(ring)}"/>`;
              continue;
            }
            const k = roll < 0.05 ? 3 : roll < 0.11 ? 2 : 1;
            lit += `<polygon points="${pts(ring)}" ${st({ fill: heat[k] })}/>`;
            boxes += `<rect x="${n(Math.min(...xs) - 4)}" y="${n(Math.min(...ys) - 4)}" width="${n(Math.max(...xs) - Math.min(...xs) + 8)}" height="${n(Math.max(...ys) - Math.min(...ys) + 8)}" ${st({ stroke: accent, width: 1.3, dash: '5 4' })}/>`;
          }
        }
      }
    return `<g ${st({ fill: landC, stroke: line })}>${plain}</g>${lit}${boxes}`;
  },
};

/** The cover as an `<svg>` string. `id` keeps gradient names apart when a page shows several covers. */
export function coverSvg(kind: CoverKind, id: string) {
  const g = `heat-${id.replace(/[^a-z0-9]/gi, '-')}`;
  const stops = heat.map((c, i) => `<stop offset="${i / 3}" style="stop-color:${c}"/>`).join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" focusable="false">` +
    `<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="90" y1="0" x2="1110" y2="0">${stops}</linearGradient></defs>` +
    `<rect width="${W}" height="${H}" style="fill:${field}"/>` +
    (kind === 'footprints' || kind === 'graph' ? '' : graticule()) +
    draw[kind](g) +
    '</svg>'
  );
}
