import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { renderMarkdown, type HeadingItem } from './markdown';

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  updatedDate?: string;
  category: string;
  tags: string[];
  summary: string;
  featured: boolean;
  draft: boolean;
  html: string;
  headings: HeadingItem[];
  readingMinutes: number;
  wordCount: number;
  plainText: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  tagline: string;
  period: string;
  category: string;
  featured: boolean;
  order: number;
  metrics: string[];
  stack: string[];
  links: {
    github?: string;
    demo?: string;
    paper?: string;
  };
  html: string;
  headings: HeadingItem[];
  plainText: string;
}

const BLOG_DIR = path.resolve(process.cwd(), 'src/content/blog');
const PROJECTS_DIR = path.resolve(process.cwd(), 'src/content/projects');

let cachedPosts: BlogPost[] | null = null;
let cachedProjects: ProjectItem[] | null = null;

function isDevMode(): boolean {
  try {
    return Boolean(import.meta.env?.DEV);
  } catch {
    return false;
  }
}

function formatDate(value: unknown, fallbackDate: Date): string {
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value.trim());
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
    return value.trim();
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return fallbackDate.toISOString().slice(0, 10);
}

function extractFirstHeading(rawBody: string): string | null {
  const match = rawBody.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : null;
}

function extractExcerpt(plainText: string, maxLen = 140): string {
  const cleaned = plainText.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen).trimEnd()}…`;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function makeSlug(fileName: string): string {
  return fileName
    .replace(/\.md$/i, '')
    .trim()
    .replace(/\s+/g, '-');
}

export async function getAllPosts(): Promise<BlogPost[]> {
  if (cachedPosts && !isDevMode()) return cachedPosts;
  if (!fs.existsSync(BLOG_DIR)) return [];

  const entries = fs
    .readdirSync(BLOG_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.md$/i.test(entry.name));

  const posts: BlogPost[] = [];

  for (const entry of entries) {
    const filePath = path.join(BLOG_DIR, entry.name);
    const stat = fs.statSync(filePath);
    const rawFile = fs.readFileSync(filePath, 'utf-8');
    const { data, content } = matter(rawFile);

    if (data.draft === true) continue;

    const rendered = await renderMarkdown(content);
    const slug =
      typeof data.slug === 'string' && data.slug.trim()
        ? data.slug.trim()
        : makeSlug(entry.name);

    const fallbackHeading = extractFirstHeading(content);
    const title =
      typeof data.title === 'string' && data.title.trim()
        ? data.title.trim()
        : fallbackHeading || slug;

    const summary =
      typeof data.summary === 'string' && data.summary.trim()
        ? data.summary.trim()
        : typeof data.description === 'string' && data.description.trim()
          ? data.description.trim()
          : extractExcerpt(rendered.plainText);

    posts.push({
      slug,
      title,
      date: formatDate(data.date, stat.mtime),
      updatedDate: data.updatedDate
        ? formatDate(data.updatedDate, stat.mtime)
        : undefined,
      category:
        typeof data.category === 'string' && data.category.trim()
          ? data.category.trim()
          : '文献阅读',
      tags: toStringArray(data.tags),
      summary,
      featured: Boolean(data.featured),
      draft: Boolean(data.draft),
      ...rendered,
    });
  }

  posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

  if (!isDevMode()) cachedPosts = posts;
  return posts;
}

export async function getAllProjects(): Promise<ProjectItem[]> {
  if (cachedProjects && !isDevMode()) return cachedProjects;
  if (!fs.existsSync(PROJECTS_DIR)) return [];

  const entries = fs
    .readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.md$/i.test(entry.name));

  const projects: ProjectItem[] = [];

  for (const entry of entries) {
    const filePath = path.join(PROJECTS_DIR, entry.name);
    const rawFile = fs.readFileSync(filePath, 'utf-8');
    const { data, content } = matter(rawFile);

    if (data.draft === true) continue;

    const rendered = await renderMarkdown(content);
    const slug =
      typeof data.slug === 'string' && data.slug.trim()
        ? data.slug.trim()
        : makeSlug(entry.name);

    const fallbackHeading = extractFirstHeading(content);
    const title =
      typeof data.title === 'string' && data.title.trim()
        ? data.title.trim()
        : fallbackHeading || slug;

    const linksObj =
      data.links && typeof data.links === 'object'
        ? (data.links as Record<string, unknown>)
        : {};

    projects.push({
      slug,
      title,
      tagline:
        typeof data.tagline === 'string' && data.tagline.trim()
          ? data.tagline.trim()
          : extractExcerpt(rendered.plainText, 110),
      period:
        typeof data.period === 'string' && data.period.trim()
          ? data.period.trim()
          : '2026',
      category:
        typeof data.category === 'string' && data.category.trim()
          ? data.category.trim()
          : '工程项目',
      featured: data.featured !== false,
      order: typeof data.order === 'number' ? data.order : 99,
      metrics: toStringArray(data.metrics),
      stack: toStringArray(data.stack),
      links: {
        github:
          typeof linksObj.github === 'string' && linksObj.github.trim()
            ? linksObj.github.trim()
            : undefined,
        demo:
          typeof linksObj.demo === 'string' && linksObj.demo.trim()
            ? linksObj.demo.trim()
            : undefined,
        paper:
          typeof linksObj.paper === 'string' && linksObj.paper.trim()
            ? linksObj.paper.trim()
            : undefined,
      },
      html: rendered.html,
      headings: rendered.headings,
      plainText: rendered.plainText,
    });
  }

  projects.sort((a, b) => a.order - b.order || b.period.localeCompare(a.period));

  if (!isDevMode()) cachedProjects = projects;
  return projects;
}

export async function getAllTags(): Promise<{ tag: string; count: number }[]> {
  const posts = await getAllPosts();
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
