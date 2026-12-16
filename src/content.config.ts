import { defineCollection } from 'astro:content';

// Markdown files in src/content/ are rendered directly by src/utils/content.ts
// with custom pre-CommonMark dual-syntax LaTeX normalization. Using no-op loaders
// silences Astro 5's auto-collection deprecation warning without double-compiling
// Markdown or rejecting raw notes that lack strict frontmatter.
const passthroughLoader = (name: string) => ({
  name,
  load: async () => {},
});

export const collections = {
  blog: defineCollection({ loader: passthroughLoader('blog-passthrough') }),
  projects: defineCollection({ loader: passthroughLoader('projects-passthrough') }),
};
