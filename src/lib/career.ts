import { geoInterpolate } from 'd3-geo';
import type { CollectionEntry } from 'astro:content';
import { month } from './content';
import { yearsByPlace } from './map';

type LonLat = [number, number];

/** 52.52°N 13.40°E */
export const coords = ([lon, lat]: LonLat) =>
  `${Math.abs(lat).toFixed(2)}°${lat < 0 ? 'S' : 'N'} ${Math.abs(lon).toFixed(2)}°${lon < 0 ? 'W' : 'E'}`;

/** Jobs and degrees in the order they started, the places they happened and the journeys between them. */
export function career(me: CollectionEntry<'profile'>['data']) {
  const entries = [
    ...me.work.map((e, i) => ({ ...e, key: `work:${i}` })),
    ...me.education.map((e, i) => ({ ...e, key: `education:${i}` })),
  ]
    .filter((e) => e.place)
    .sort((a, b) => +a.start - +b.start);

  const years = yearsByPlace(entries);
  const stops = [...years].map(([name, y]) => ({ name, at: me.places[name], years: +y.toFixed(1) }));
  const stopOf = (place: string) => stops.findIndex((s) => s.name === place);

  const legs: { pair: string; coordinates: LonLat[] }[] = [];
  const steps = entries.map((e, i) => {
    const from = entries[i - 1]?.place;
    let leg = -1;
    if (from && from !== e.place) {
      const pair = [from, e.place].sort().join('|');
      leg = legs.findIndex((l) => l.pair === pair);
      if (leg < 0) {
        const between = geoInterpolate(me.places[from], me.places[e.place!]);
        const coordinates = Array.from({ length: 49 }, (_, k) => between(k / 48).map((v) => +v.toFixed(3)) as LonLat);
        leg = legs.push({ pair, coordinates }) - 1;
      }
    }
    return {
      key: e.key,
      title: e.title,
      org: e.org.split(',')[0],
      when: `${month(e.start)} to ${month(e.end)}`,
      year: e.start.getUTCFullYear(),
      place: e.place!,
      coords: coords(me.places[e.place!]),
      stop: stopOf(e.place!),
      leg,
    };
  });

  return { kind: 'career' as const, steps, stops, legs: legs.map((l) => l.coordinates) };
}
export type CareerData = ReturnType<typeof career>;

/** The career as stays in one place, newest first: jobs and degrees that follow each other in the same city are one stay. */
export function stays(me: CollectionEntry<'profile'>['data']) {
  const entries = [...me.work, ...me.education].filter((e) => e.place).sort((a, b) => +a.start - +b.start);
  const list: { place: string; from: number; to?: number; what: string[]; now: boolean }[] = [];
  for (const e of entries) {
    const last = list.at(-1);
    const what = `${e.title.replace(/\s*\(.*\)$/, '')}, ${e.org.split(',')[0]}`;
    const to = e.end?.getUTCFullYear();
    if (last && last.place === e.place) {
      last.what.push(what);
      last.to = last.now || !to ? undefined : Math.max(last.to ?? 0, to);
      last.now ||= !e.end;
    } else list.push({ place: e.place!, from: e.start.getUTCFullYear(), to, what: [what], now: !e.end });
  }
  return list.reverse();
}
