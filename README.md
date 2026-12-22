# andreshernandez.dev

Personal site built with [Astro](https://astro.build). Content is Markdown; the output is static HTML on GitHub Pages.

```bash
pnpm install
pnpm dev       # http://localhost:4321, with a "Try a look" panel for colours and fonts
pnpm build     # writes dist/ and the search index
pnpm preview   # serves the built site, search included
```

## Make it yours

| To change | Edit |
| --- | --- |
| Colours, fonts, corners, menu, home page sections, basemap, analytics | `src/site.config.ts` |
| Bio, photo, jobs, degrees, skills, links | `src/content/profile/index.md` |
| CV | `public/uploads/andreshernandez_cv.pdf` |
| A palette's exact colours, or a new palette | `src/styles/palettes.css` |

The globe on the home page and the experience page is drawn from the jobs and degrees in the profile. For a job in a new city, add the city under `places` and name it in the job's `place`.

## Maps

Maps use [MapLibre GL](https://maplibre.org) with the free [OpenFreeMap](https://openfreemap.org) basemap, recoloured to the palette. To use another basemap, set `map.style` in `src/site.config.ts` to any MapLibre style URL. The map colours of each palette are the `--map-*` and `--heat-*` values in `src/styles/palettes.css`.

A project gets a map from a `map:` block in its front matter. It replaces the image on the site. The project's `image` is then only the link preview shown when the page is shared; the current ones are screenshots of the maps.

```yaml
map:
  caption: "Where the numbers come from."
  unit: Relative risk          # what `value` measures
  pitch: 50                    # tilt, 0 to 70
  bearing: -12                 # rotation
  layers:
    - { name: Ohio, states: [Ohio] }                      # US states, outlined
    - { name: Colombia, countries: [Colombia] }           # countries
    - { name: Dayton, at: [-84.19, 39.76], radiusKm: 12.64, value: 3.61, label: RR 3.61 }  # a circle; value sets colour and height
    - { name: Columbus, at: [-82.99, 39.96] }             # a labelled point
    - { name: Site, polygon: [[13.3, 52.4], [13.5, 52.4], [13.5, 52.6]] }  # any shape
```

Coordinates are `[longitude, latitude]`. `side: left` moves a label to the other side of its point, and `marker: false` hides it.

## Add a post or project

Create `src/content/blog/my_post/index.md` (or `src/content/projects/...`); the folder name becomes the URL.

```yaml
---
title: "My post"
date: 2026-01-15
tags: ["PostGIS"]
image: ./featured.jpg   # optional
summary: One sentence.  # optional, defaults to the first paragraph
draft: true             # optional, visible only in pnpm dev
---
```

Maths (`$x^2$`), highlighted code and `mermaid` diagrams work in any post. Posts with the same `series` value link to each other, ordered by `part`; `listed: false` keeps a post out of the lists.
