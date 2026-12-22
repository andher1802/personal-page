import rss from '@astrojs/rss';
import { site } from '../site.config';
import { excerpt, listedPosts, titleOf } from './content';

export const feed = async () =>
  rss({
    title: site.title,
    description: site.description,
    site: site.url,
    items: (await listedPosts()).map((p) => ({
      title: titleOf(p), pubDate: p.data.date, description: excerpt(p), link: `/blog/${p.id}/`, categories: p.data.tags,
    })),
  });
