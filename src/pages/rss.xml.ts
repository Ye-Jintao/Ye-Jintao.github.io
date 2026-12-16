import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { siteConfig } from '../config/site';
import { getAllPosts } from '../utils/content';
import { withBase } from '../utils/paths';

export async function GET(context: APIContext) {
  const posts = await getAllPosts();
  return rss({
    title: siteConfig.title,
    description: siteConfig.description,
    site: context.site || 'https://ye-jintao.github.io',
    items: posts.map((post) => ({
      title: post.title,
      pubDate: new Date(post.date),
      description: post.summary,
      link: withBase(`/blog/${post.slug}/`),
    })),
  });
}
