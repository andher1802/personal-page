/**
 * Everything you are likely to personalise lives in this file.
 * Your bio, jobs, degrees and links live in src/content/profile/index.md.
 */
export type Palette = 'basemap' | 'ocean' | 'dusk' | 'forest' | 'paper';
export type FontSet = 'grotesk' | 'editorial';
export type Section = 'about' | 'projects' | 'posts' | 'education';

export const site = {
  url: 'https://andreshernandez.dev',
  /** Shown in browser tabs and as the headline in search results. */
  title: 'Andres Hernandez | Geospatial Data Engineer and Data Scientist',
  /** The text under that headline in search results: one sentence, up to about 155 characters. */
  description:
    'Andres Hernandez-Camacho is a geospatial data engineer and data scientist in Berlin: cloud-native geospatial pipelines, spatiotemporal ML and health research.',
  lang: 'en',

  /** Look. Run `pnpm dev` to try every combination from the panel in the corner. */
  palette: 'basemap' as Palette, // colours are defined in src/styles/palettes.css
  fonts: 'grotesk' as FontSet,
  corners: '6px', // '0px' for square corners, '16px' for very round ones
  defaultTheme: 'dark' as 'auto' | 'light' | 'dark',

  menu: [
    { label: 'Bio', href: '/' },
    { label: 'Blogs', href: '/blog/' },
    { label: 'Experience', href: '/experience/' },
    { label: 'Projects', href: '/projects/' },
  ],

  home: {
    /** Reorder or delete entries to change the home page. */
    sections: ['about', 'projects', 'posts', 'education'] as Section[],
    projects: 3,
    posts: 4,
    /** Top of the home page: 'globe' (interactive), 'hex' (a drawing, no map tiles) or false. */
    map: 'globe' as 'globe' | 'hex' | false,
    /** Play the career tour on the globe when the page opens. */
    tour: true,
  },

  map: {
    /** Basemap for the globe and project maps: any MapLibre style URL.
     *  OpenFreeMap is free and needs no key. The site recolours it to match the palette. */
    style: 'https://tiles.openfreemap.org/styles/dark',
  },

  /** Hide the emoji at the start of post titles. */
  hideTitleEmoji: true,

  /** Set to '' to turn analytics off. Only loaded on the published site. */
  googleAnalytics: 'G-P1PVF8Z6NV',

  license: {
    label: 'CC BY-NC-ND 4.0',
    url: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
  },
};
