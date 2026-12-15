/**
 * Joins an internal path with Astro's configured BASE_URL so links work both
 * at root domains (Vercel / custom domain) and repo subpaths (GitHub Pages).
 */
export function withBase(path: string): string {
  if (!path) return import.meta.env.BASE_URL || '/';
  if (/^(https?:\/\/|mailto:|tel:|#)/i.test(path)) return path;

  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}` || '/';
}
