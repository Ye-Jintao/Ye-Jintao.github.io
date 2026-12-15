import type { APIRoute } from 'astro';
import { getAllPosts, getAllProjects } from '../utils/content';
import { withBase } from '../utils/paths';

export const GET: APIRoute = async () => {
  const [posts, projects] = await Promise.all([getAllPosts(), getAllProjects()]);

  const items = [
    ...posts.map((post) => ({
      type: 'post' as const,
      title: post.title,
      url: withBase(`/blog/${post.slug}`),
      category: post.category,
      tags: post.tags,
      date: post.date,
      summary: post.summary,
      contentSnippet: post.plainText.slice(0, 2000),
    })),
    ...projects.map((project) => ({
      type: 'project' as const,
      title: project.title,
      url: withBase(`/projects/${project.slug}`),
      category: project.category,
      tags: project.stack,
      date: project.period,
      summary: project.tagline,
      contentSnippet: project.plainText.slice(0, 1500),
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
