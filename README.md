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
| Colours, fonts, corners, menu, home page sections, analytics | `src/site.config.ts` |
| Bio, photo, jobs, degrees, skills, links | `src/content/profile/index.md` |
| CV | `public/uploads/andreshernandez_cv.pdf` |
| A palette's exact colours, or a new palette | `src/styles/palettes.css` |

The home page map is drawn from the jobs and degrees in the profile. For a job in a new city, add the city under `places` and name it in the job's `place`.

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
