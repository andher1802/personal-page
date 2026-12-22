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
| Bio, photo, role, jobs, degrees, expertise, publications, links | `src/content/profile/index.md` |
| CV | `public/uploads/andreshernandez_cv.pdf` |
| A palette's exact colours, or a new palette | `src/styles/palettes.css` |

The globe on the home page and the experience page is drawn from the jobs and degrees in the profile. For a job in a new city, add the city under `places` and name it in the job's `place`. A place can be the exact building: when the tour plays on the home page, and as the experience page is read, the globe flies in to the coordinates you give. `map.placeZoom` in `src/site.config.ts` sets how close (15 shows the building and its streets; `false` keeps the whole globe in view).

## The profile

The home page is built from `src/content/profile/index.md`, top to bottom:

| On the page | In the profile |
| --- | --- |
| Name, role and the sentence under it | `name`, `role`, `tagline` |
| The fact sheet under the globe | your current job, your first `education` entry, then `highlights`, then `languages` |
| What I do | `expertise`: a title, a sentence, a `stack` and links to `evidence` |
| Publications | `publications`: title as published, journal, year, DOI |
| Path | worked out from `work` and `education` |
| Contact, in the footer of every page | `email`, `location`, `links` and `openTo` |

`openTo` says what you want to be contacted for ("senior geospatial roles, consulting"). It is commented out; fill it in to show it.

`domains` and every `stack` together are what the site tells search engines and AI agents you know about, so name the fields and tools you want to be found for.

A project gets its fact rows from `role`, `methods`, `tools` and `outcome` in its front matter. A publication with `project: <folder>` is linked from that project page and shown as "Published" on its card.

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
title: "My post: what it covers"
date: 2026-01-15
updated: 2026-03-02     # optional, set when you revise the post
summary: "One sentence, up to about 155 characters."  # shown in lists and search results
takeaways:              # optional, the "Key points" box at the top
  - "One concrete thing the post teaches"
tags: ["PostGIS"]
cover: polygon          # optional, a drawn cover (blog posts); or image: ./picture.jpg
draft: true             # optional, visible only in pnpm dev
---
```

Maths (`$x^2$`), highlighted code and `mermaid` diagrams work in any post. Diagrams take their colours from the palette; `classDef` colours are kept, per-box `style` lines are ignored. Posts with the same `series` value link to each other, ordered by `part`; `listed: false` keeps a post out of the lists.

Covers are drawn in `src/lib/covers.ts` from the palette colours, so they change with the palette: `sigmoid`, `odds`, `pipeline`, `graph`, `layers`, `polygon`, `cluster`, `footprints`. To add one, add its name to `COVERS` and a function to `draw` in that file. A PNG of each cover is built for link previews.

## Search engines and AI agents

Each page gets its title, description, canonical address, link-preview tags and schema.org data from the front matter and the profile; nothing to maintain by hand. What you control:

- **Titles and summaries.** The `title` and `summary` of a post are what search results show. Name the tools and the outcome ("Serve PostGIS data with FastAPI"), keep the summary to one sentence.
- **Headings.** Start sections at `##` and do not skip levels. The `##` headings become the "On this page" list.
- **Key points.** `takeaways` gives readers and AI agents the answer before the detail.
- **Site-wide wording.** `title` and `description` in `src/site.config.ts`, `role` and the bio in the profile.

For AI agents the build also writes:

- `/llms.txt`: who you are as a list of facts (role, domain, degree, stack, location, contact), then a map of the site.
- `/index.md`, `/experience.md`, `/projects.md`, `/publications.md` and `/work-with-me.md`: those pages as Markdown.
- A Markdown copy of every post and project at its address with `.md` in place of the last `/`.
- `/llms-full.txt`: everything in one file.

Every page carries schema.org data for you as a `Person`: job title, occupation and skills, degrees, workplace and what you know about. Each publication is a `ScholarlyArticle` identified by its DOI. The footer links the plain-text files, and `public/robots.txt` allows all crawlers; edit it to exclude any.

## Getting found

The site is built so search engines can read who you are: every page has its own title and description, a sitemap, and schema.org data naming you, your job title, skills and degrees. Three things are yours to do, once:

1. **Google Search Console** (search.google.com/search-console): add `https://andreshernandez.dev`, choose the "HTML tag" method, paste the code into `verification.google` in `src/site.config.ts`, publish, then press Verify. Under Sitemaps, submit `sitemap-index.xml`.
2. **Bing Webmaster Tools** (bing.com/webmasters): the same, with `verification.bing`. Bing's index also feeds several AI assistants.
3. **Links to the site**: put the address on your LinkedIn, GitHub, Google Scholar and ResearchGate profiles. Links from pages about you are what tells a search engine the site is yours.

The "Work with me" page (`/work-with-me/`) is the one written for recruiters and companies. Its facts come from `hire` in the profile (roles, engagements, work mode, work authorization) and its heading and description from `hire` in `src/site.config.ts`. Remove `hire` from the profile and the "Hire me" menu entry to drop it.
