// Draws every [data-map] element on the page with MapLibre GL.
// A map is created when it scrolls near the screen and removed when it leaves,
// so a page with many maps never holds more than a few WebGL contexts.
import type { Map as GLMap, StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { CareerData } from '../lib/career';
import type { ProjectMapData } from '../lib/geo';

type GL = typeof import('maplibre-gl');
type Data = CareerData | Omit<ProjectMapData, 'legend' | 'rows'>;
type Colours = ReturnType<typeof colours>;

const still = matchMedia('(prefers-reduced-motion: reduce)');
let library: Promise<GL> | undefined;
const gl = () =>
  (library ??= import('maplibre-gl').then((m) => {
    m.setWorkerUrl(workerUrl);
    return m;
  }));

const fetched = new Map<string, Promise<unknown>>();
function json<T>(url: string) {
  if (!fetched.has(url))
    fetched.set(url, fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${url}: ${r.status}`)))));
  return fetched.get(url) as Promise<T>;
}

/** The palette's map colours (src/styles/palettes.css), resolved to rgb(). */
function colours(el: HTMLElement) {
  const probe = el.appendChild(document.createElement('i'));
  const read = (name: string) => {
    probe.style.color = `var(${name})`;
    return getComputedStyle(probe).color;
  };
  const c = {
    land: read('--map-land'),
    water: read('--map-water'),
    road: read('--map-road'),
    line: read('--map-line'),
    label: read('--map-label'),
    accent: read('--map-accent'),
    heat: [read('--heat-1'), read('--heat-2'), read('--heat-3'), read('--heat-4')],
  };
  probe.remove();
  return c;
}

/** The basemap from site.config.ts, recoloured to the palette. Without a connection: plain land. */
async function basemap(el: HTMLElement, c: Colours, globe: boolean): Promise<StyleSpecification> {
  let style: any;
  try {
    style = structuredClone(await json(el.dataset.style!));
  } catch {
    style = { version: 8, sources: {}, layers: [{ id: 'background', type: 'background' }] };
  }
  const drop = globe ? /landcover|landuse|aeroway|building|oneway|highway_name|pier|place_state|water_name/ : /landcover|landuse|aeroway|building|oneway|highway_name|pier/;
  style.layers = style.layers.filter((l: any) => !drop.test(l.id));
  for (const layer of style.layers) {
    const paint = (layer.paint ??= {});
    const id: string = layer.id;
    if (layer.type === 'background') paint['background-color'] = c.land;
    else if (id.startsWith('water') && layer.type !== 'symbol') paint[`${layer.type}-color`] = c.water;
    else if (id.startsWith('boundary')) paint['line-color'] = c.line;
    else if (layer.type === 'line') paint['line-color'] = /casing|dashline/.test(id) ? c.land : c.road;
    else if (layer.type === 'symbol') {
      paint['text-color'] = id.startsWith('water') ? c.line : c.label;
      paint['text-halo-color'] = c.land;
      paint['text-halo-width'] = 1.2;
      if (id.startsWith('place')) layer.layout['text-field'] = ['coalesce', ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];
      delete layer.layout?.['icon-image']; // place dots come from a sprite this style does not ship
    }
  }
  if (globe) {
    style.projection = { type: 'globe' };
    style.sky = { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.7, 4, 0.7, 6, 0] };
  }
  return style;
}

const ramp = (c: Colours) => ['interpolate', ['linear'], ['get', 't'], 0, c.heat[0], 0.4, c.heat[1], 0.7, c.heat[2], 1, c.heat[3]];

function pin(name: string, label = '', side = 'right') {
  const el = document.createElement('div');
  el.className = `pin ${side}`;
  el.append(document.createElement('i'));
  const text = el.appendChild(document.createElement('span'));
  text.appendChild(document.createElement('em')).textContent = name;
  if (label) text.appendChild(document.createElement('b')).textContent = label;
  return el;
}

/* ---------- project maps: shapes rising from a tilted basemap ---------- */

function project(lib: GL, el: HTMLElement, data: Extract<Data, { kind: 'project' }>, style: StyleSpecification, c: Colours) {
  const page = el.dataset.mode === 'page';
  const box = el.querySelector<HTMLElement>('.gl')!;
  const map = new lib.Map({
    container: box,
    style,
    bounds: data.bounds,
    fitBoundsOptions: { bearing: data.bearing },
    maxPitch: 70,
    interactive: page,
    cooperativeGestures: page,
    attributionControl: { compact: true },
  });
  // Fit flat first, then tilt: tilting brings the near edge closer, so step back a little.
  // A tilted view looks shorter than the flat one it was fitted to, so move in when height was the limit.
  const [w, s, e, n] = data.bounds;
  const y = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * (180 / Math.PI);
  const spare = Math.log2(box.clientWidth / box.clientHeight / ((e - w) / (y(n) - y(s))));
  const tilt = Math.log2(1 / Math.cos((data.pitch * Math.PI) / 180));
  map.jumpTo({ pitch: data.pitch, zoom: map.getZoom() + 0.6 * Math.max(0, Math.min(spare, tilt)) - 0.1 });
  map.panBy([0, (box.clientHeight * data.pitch) / 1200], { animate: false });
  if (page) map.addControl(new lib.NavigationControl({ visualizePitch: true }), 'top-right');

  map.on('load', () => {
    const labels = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
    map.addSource('shapes', { type: 'geojson', data: data.shapes });
    map.addLayer({ id: 'area', type: 'fill', source: 'shapes', filter: ['!', ['has', 't']], paint: { 'fill-color': c.accent, 'fill-opacity': 0.1 } }, labels);
    map.addLayer({ id: 'outline', type: 'line', source: 'shapes', filter: ['!', ['has', 't']], paint: { 'line-color': c.accent, 'line-width': 1.5 } }, labels);
    map.addLayer({ id: 'base', type: 'line', source: 'shapes', filter: ['has', 't'], paint: { 'line-color': ramp(c) as any, 'line-width': 2, 'line-blur': 1 } });
    const height = (k: number) => ['*', ['get', 'h'], k] as any;
    map.addLayer({
      id: 'data',
      type: 'fill-extrusion',
      source: 'shapes',
      filter: ['has', 't'],
      paint: { 'fill-extrusion-color': ramp(c) as any, 'fill-extrusion-height': height(still.matches ? 1 : 0), 'fill-extrusion-opacity': 0.88 },
    });
    const mark = (m: (typeof data.markers)[number], side: string) =>
      new lib.Marker({ element: pin(m.name, m.label, side), anchor: side === 'left' ? 'right' : 'left', offset: [side === 'left' ? 6 : -6, 0] }).setLngLat(m.at).addTo(map);
    const frame = box.getBoundingClientRect();
    for (const m of data.markers) {
      const marker = mark(m, m.side);
      // A label that runs off the edge moves to the other side of its point, if it fits there.
      const label = marker.getElement().getBoundingClientRect();
      const point = map.project(m.at).x;
      const cut = m.side === 'left' ? label.left < frame.left : label.right > frame.right;
      const room = m.side === 'left' ? frame.width - point : point;
      if (cut && room > label.width) {
        marker.remove();
        mark(m, m.side === 'left' ? 'right' : 'left');
      }
    }
    el.dataset.state = 'ready';

    if (!still.matches) {
      const start = performance.now();
      const rise = (now: number) => {
        const k = Math.min(1, (now - start) / 1100);
        if (!map.getLayer('data')) return;
        map.setPaintProperty('data', 'fill-extrusion-height', height(1 - (1 - k) ** 3));
        if (k < 1) requestAnimationFrame(rise);
      };
      requestAnimationFrame(rise);
    }
  });

  if (page) {
    const tip = new lib.Popup({ closeButton: false, closeOnClick: false, offset: 12 });
    const show = (e: any) => {
      const p = e.features?.[0]?.properties;
      if (!p) return;
      const body = document.createElement('div');
      body.textContent = p.name;
      if (p.label) body.appendChild(document.createElement('b')).textContent = p.label;
      tip.setLngLat(e.lngLat).setDOMContent(body).addTo(map);
    };
    for (const layer of ['data', 'area']) {
      map.on('mousemove', layer, show);
      map.on('mouseleave', layer, () => tip.remove());
    }
  } else if (!still.matches) {
    // A card orbits slowly while the pointer is over it.
    const card = el.closest('li') ?? el;
    const orbit = () => map.rotateTo(map.getBearing() + 120, { duration: 40_000, easing: (t) => t });
    const rest = () => map.stop();
    card.addEventListener('pointerenter', orbit);
    card.addEventListener('pointerleave', rest);
    map.once('remove', () => {
      card.removeEventListener('pointerenter', orbit);
      card.removeEventListener('pointerleave', rest);
    });
  }
  return map;
}

/* ---------- career globe: places, journeys and a tour through them ---------- */

function career(lib: GL, el: HTMLElement, data: Extract<Data, { kind: 'career' }>, style: StyleSpecification, c: Colours) {
  const box = el.querySelector<HTMLElement>('.gl')!;
  const { steps, stops } = data;
  // The globe is drawn larger towards the poles at the same zoom; undo that so it keeps its size as it turns.
  const zoomAt = (lat: number) =>
    Math.log2((Math.min(box.clientWidth, box.clientHeight) * 1.3) / 163) + Math.log2(Math.cos((lat * Math.PI) / 180));
  let at = steps.length - 1;
  const map = new lib.Map({
    container: box,
    style,
    center: stops[steps[at].stop].at,
    zoom: zoomAt(stops[steps[at].stop].at[1]),
    maxZoom: 7,
    cooperativeGestures: true,
    dragRotate: false,
    pitchWithRotate: false,
    attributionControl: { compact: true },
  });
  map.touchZoomRotate.disableRotation();

  const pins = stops.map((s) => pin(s.name));
  const say = (key: string, text: string) => {
    const node = el.querySelector(`[data-hud="${key}"]`);
    if (node) node.textContent = text;
  };

  function go(index: number, move = true) {
    at = (index + steps.length) % steps.length;
    const step = steps[at];
    const target = stops[step.stop].at;
    pins.forEach((p, i) => p.classList.toggle('on', i === step.stop));
    say('place', step.place);
    say('coords', step.coords);
    say('title', step.title);
    say('org', step.org);
    say('when', step.when);
    el.querySelectorAll('[data-go]').forEach((b, i) => (i === at ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    if (map.getLayer('leg-on')) map.setFilter('leg-on', ['==', ['get', 'i'], step.leg]);
    const view = { center: target, zoom: zoomAt(target[1]) };
    if (!move || still.matches) map.jumpTo(view);
    else map.flyTo({ ...view, duration: 2400, curve: 1, essential: true });
  }

  // The tour plays from the first step to today, and stops when the visitor takes over.
  let timer = 0;
  let played = false;
  const playButton = el.querySelector<HTMLButtonElement>('[data-act="play"]');
  const playing = () => timer !== 0;
  function pause() {
    clearTimeout(timer);
    timer = 0;
    if (playButton) playButton.textContent = at < steps.length - 1 ? 'Play' : played ? 'Replay' : 'Play the tour';
  }
  function play() {
    played = true;
    if (at === steps.length - 1) go(0);
    if (playButton) playButton.textContent = 'Pause';
    const next = () => {
      if (!document.hidden) go(at + 1);
      if (at === steps.length - 1) pause();
      else timer = window.setTimeout(next, 3600);
    };
    timer = window.setTimeout(next, 3600);
  }

  const act = (e: Event) => {
    const button = (e.target as HTMLElement).closest<HTMLElement>('[data-go], [data-act]');
    if (!button) return;
    const action = button.dataset.act;
    if (action === 'play') return playing() ? pause() : play();
    pause();
    go(button.dataset.go ? +button.dataset.go : at + (action === 'next' ? 1 : -1));
  };
  el.addEventListener('click', act);
  map.on('dragstart', pause);

  // On the experience page the globe follows the entry being read.
  const entries = el.dataset.follow === undefined ? [] : [...document.querySelectorAll<HTMLElement>('[data-step]')];
  const reading = new IntersectionObserver(
    (seen) => {
      const entry = seen.find((s) => s.isIntersecting)?.target as HTMLElement | undefined;
      if (!entry) return;
      entries.forEach((e) => e.classList.toggle('here', e === entry));
      const index = steps.findIndex((s) => s.key === entry.dataset.step);
      if (index >= 0 && index !== at) go(index);
    },
    // The entry being read: a band below the globe on a phone, where the globe sticks to the top.
    { rootMargin: matchMedia('(max-width: 900px)').matches ? '-52% 0px -38% 0px' : '-35% 0px -55% 0px' },
  );

  map.on('load', () => {
    map.addSource('legs', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: data.legs.map((coordinates, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'LineString', coordinates } })) },
    });
    map.addSource('stops', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: stops.map((s) => ({ type: 'Feature', properties: { years: s.years }, geometry: { type: 'Point', coordinates: s.at } })) },
    });
    map.addLayer({ id: 'legs', type: 'line', source: 'legs', paint: { 'line-color': c.accent, 'line-width': 1.2, 'line-opacity': 0.55, 'line-dasharray': [2, 2] } });
    map.addLayer({ id: 'leg-on', type: 'line', source: 'legs', filter: ['==', ['get', 'i'], -1], paint: { 'line-color': c.heat[3], 'line-width': 2.5 } });
    map.addLayer({
      id: 'years',
      type: 'circle',
      source: 'stops',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['get', 'years'], 0, 10, 12, 34],
        'circle-color': c.heat[2],
        'circle-blur': 1,
        'circle-opacity': 0.75,
        'circle-pitch-alignment': 'map',
      },
    });
    stops.forEach((s, i) => new lib.Marker({ element: pins[i], anchor: 'left', offset: [-6, 0], opacityWhenCovered: '0' }).setLngLat(s.at).addTo(map));
    el.dataset.state = 'ready';
    entries.forEach((e) => reading.observe(e));
    if (el.dataset.tour !== undefined && !still.matches) {
      go(0, false);
      play();
    } else {
      go(at, false);
      pause();
    }
  });

  map.once('remove', () => {
    pause();
    reading.disconnect();
    el.removeEventListener('click', act);
  });
  return map;
}

/* ---------- create near the screen, remove when far ---------- */

const mounted = new Map<HTMLElement, { map?: GLMap; gone?: boolean; failed?: boolean }>();

async function mount(el: HTMLElement) {
  if (mounted.has(el)) return;
  const slot: { map?: GLMap; gone?: boolean; failed?: boolean } = {};
  mounted.set(el, slot);
  try {
    const [lib, data] = await Promise.all([gl(), json<Data>(el.dataset.map!)]);
    const c = colours(el);
    const style = await basemap(el, c, data.kind === 'career');
    if (slot.gone) return;
    slot.map = data.kind === 'career' ? career(lib, el, data, style, c) : project(lib, el, data, style, c);
  } catch (error) {
    console.warn('Map could not be drawn', error);
    slot.failed = true;
    el.dataset.state = 'failed';
  }
}

function unmount(el: HTMLElement) {
  const slot = mounted.get(el);
  if (!slot || slot.failed) return;
  slot.gone = true;
  slot.map?.remove();
  mounted.delete(el);
  delete el.dataset.state;
}

const near = new IntersectionObserver(
  (changes) => changes.forEach((change) => (change.isIntersecting ? mount : unmount)(change.target as HTMLElement)),
  { rootMargin: '500px 0px' },
);
document.querySelectorAll<HTMLElement>('[data-map]').forEach((el) => near.observe(el));

// The "Try a look" panel changed the palette: redraw with the new colours.
document.addEventListener('lookchange', () => {
  for (const el of [...mounted.keys()]) {
    unmount(el);
    mount(el);
  }
});
