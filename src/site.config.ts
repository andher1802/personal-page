/**
 * Everything you are likely to personalise lives in this file.
 * Your bio, jobs, degrees and links live in src/content/profile/index.md.
 */
export type Palette = 'basemap' | 'ocean' | 'dusk' | 'forest' | 'paper';
export type FontSet = 'grotesk' | 'editorial';
export type Section = 'about' | 'expertise' | 'projects' | 'publications' | 'posts' | 'path' | 'education';

export const site = {
  url: 'https://andreshernandez.dev',
  /** Shown in browser tabs and as the headline in search results. */
  title: 'Andres Hernandez | Senior Geospatial Data Engineer and Data Scientist',
  /** The text under that headline in search results: one sentence, up to about 155 characters. */
  description:
    'Senior geospatial data engineer and data scientist in Berlin with a PhD in Geoinformatics: cloud-native geospatial platforms and spatiotemporal models.',
  lang: 'en',

  /** Look. Run `pnpm dev` to try every combination from the panel in the corner. */
  palette: 'basemap' as Palette, // colours are defined in src/styles/palettes.css
  fonts: 'grotesk' as FontSet,
  corners: '6px', // '0px' for square corners, '16px' for very round ones
  defaultTheme: 'dark' as 'auto' | 'light' | 'dark',

  menu: [
    { label: 'About', href: '/' },
    { label: 'Experience', href: '/experience/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'Publications', href: '/publications/' },
    { label: 'Writing', href: '/blog/' },
    { label: 'Hire me', href: '/work-with-me/' },
  ],

  hire: {
    /** The page for recruiters and companies. Its facts come from `hire` in the profile. */
    heading: 'Hire a senior geospatial data engineer and data scientist',
    /** The same, as the headline in search results. */
    title: 'Hire a Senior Geospatial Data Engineer and Data Scientist',
    description: 'Hire a senior geospatial data engineer and data scientist with a PhD in Geoinformatics: remote from Berlin, for full-time roles and consulting projects.',
  },
  projects: {
    /** The sentence under the heading of the projects page, also its description for search engines and agents. */
    intro: 'Geospatial software, spatiotemporal models of epidemics and a national health app, each with my role, the methods and tools used, and where the work was published.',
  },
  home: {
    /** Reorder or delete entries to change the home page. */
    sections: ['about', 'expertise', 'projects', 'publications', 'posts', 'path'] as Section[],
    projects: 4,
    posts: 4,
    /** Top of the home page: 'globe' (interactive), 'hex' (a drawing, no map tiles) or false. */
    map: 'globe' as 'globe' | 'hex' | false,
    /** true: play the career tour when the page opens. false: open on the current job; the visitor starts the tour. */
    tour: false,
  },

  map: {
    /** Basemap for the globe and project maps: any MapLibre style URL.
     *  OpenFreeMap is free and needs no key. The site recolours it to match the palette. */
    style: 'https://tiles.openfreemap.org/styles/dark',
    /** How close the career globe flies to each place when the tour plays, and on the experience page:
     *  15 shows the building and the streets around it, 12 the city. false keeps the whole globe in view. */
    placeZoom: 15 as number | false,
  },

  /** Hide the emoji at the start of post titles. */
  hideTitleEmoji: true,

  /** Proof to search engines that the site is yours, so you can submit the sitemap and see what people search for.
   *  Paste the code each one gives you for its "HTML tag" method. See "Getting found" in the README. */
  verification: {
    google: '', // Google Search Console
    bing: '', // Bing Webmaster Tools
  },

  /** Set to '' to turn analytics off. Only loaded on the published site. */
  googleAnalytics: 'G-P1PVF8Z6NV',

  license: {
    label: 'CC BY-NC-ND 4.0',
    url: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
  },
};
