import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { site } from './src/site.config.ts';

/** When each post and project last changed (`updated`, or else `date`), for the sitemap. */
const changed = new Map();
for (const kind of ['blog', 'projects'])
  for (const file of readdirSync(`./src/content/${kind}`, { recursive: true })) {
    if (!String(file).endsWith('.md')) continue;
    const head = readFileSync(`./src/content/${kind}/${file}`, 'utf8').split('\n---')[0];
    const when = (head.match(/^updated:\s*(\S+)/m) ?? head.match(/^date:\s*(\S+)/m))?.[1];
    const id = String(file).replaceAll('\\', '/').replace(/(\/index)?\.md$/, '');
    if (when) changed.set(`${site.url}/${kind}/${id}/`, new Date(when).toISOString());
  }

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  integrations: [sitemap({
      // Topic pages only list posts, so search engines are pointed at the posts themselves.
      filter: (page) => !page.includes('/tags/'),
      serialize: (item) => ({ ...item, lastmod: changed.get(item.url) }),
    }),
  ],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: { langAlias: { Dockerfile: 'dockerfile' }, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light-dark()' },
  },
});
