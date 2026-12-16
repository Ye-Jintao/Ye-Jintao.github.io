import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { siteConfig } from '../src/config/site.ts';

const distDir = path.resolve('dist');
const publicDir = path.resolve('public');
const blogSrcDir = path.resolve('src/content/blog');
const projectSrcDir = path.resolve('src/content/projects');
let failures = 0;

function check(cond, msg) {
  if (cond) {
    console.log(`PASS: ${msg}`);
  } else {
    console.error(`FAIL: ${msg}`);
    failures++;
  }
}

function publishedSlugs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => /\.md$/i.test(f)).flatMap(file => {
    const { data } = matter.read(path.join(dir, file));
    if (data.draft === true) return [];
    const slug = typeof data.slug === 'string' ? data.slug.trim() : '';
    return [slug || file.replace(/\.md$/i, '').trim().replace(/\s+/g, '-')];
  });
}
const blogSlugs = publishedSlugs(blogSrcDir);
const projectSlugs = publishedSlugs(projectSrcDir);

const requiredFiles = [
  'index.html',
  'projects/index.html',
  'blog/index.html',
  'about/index.html',
  '404.html',
  'robots.txt',
  'search-index.json',
  'rss.xml',
  'pagefind/pagefind.js',
  ...blogSlugs.map((slug) => `blog/${slug}/index.html`),
  ...projectSlugs.map((slug) => `projects/${slug}/index.html`),
];

for (const rel of requiredFiles) {
  const full = path.join(distDir, rel);
  const exists = fs.existsSync(full) && fs.statSync(full).size > 0;
  check(exists, `dist/${rel} exists and is non-empty`);
}

// Verify standalone /categories and /tags systems are removed
check(!fs.existsSync(path.join(distDir, 'categories')), 'Standalone dist/categories/ is removed');
check(!fs.existsSync(path.join(distDir, 'tags')), 'Standalone dist/tags/ is removed');

// Verify zero dead links to /categories or /tags across generated HTML
const htmlToScan = requiredFiles.filter(file => file.endsWith('.html'));
for (const rel of htmlToScan) {
  const html = fs.readFileSync(path.join(distDir, rel), 'utf-8');
  check(!html.includes('href="/categories'), `${rel} has zero dead /categories links`);
  check(!html.includes('href="/tags'), `${rel} has zero dead /tags links`);
}

const blogIndexHtml = fs.readFileSync(path.join(distDir, 'blog/index.html'), 'utf-8');
check(blogIndexHtml.includes('data-blog-tag'), 'Posts page keeps in-page tag filter buttons');

const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const aboutHtml = fs.readFileSync(path.join(distDir, 'about/index.html'), 'utf-8');
check(homeHtml.includes(siteConfig.author), 'Homepage displays configured author');
check(homeHtml.includes(siteConfig.links.email), 'Homepage displays configured email');
check(homeHtml.includes('lg:gap-8'), 'Navbar uses widened lg:gap-8 spacing');
check(!homeHtml.includes('text-[#faf8f5]'), 'Homepage hero uses theme-adaptive pills (no hardcoded white text)');
check(!aboutHtml.includes('text-[#faf8f5]'), 'About hero uses theme-adaptive pills');
check(aboutHtml.includes('sm:grid-cols-3') && aboutHtml.includes('border-l-2'), 'About page preserves rich structured layout');

const astroAssetsDir = path.join(distDir, '_astro');
const cssFiles = fs
  .readdirSync(astroAssetsDir)
  .filter((f) => f.endsWith('.css'))
  .map((f) => fs.readFileSync(path.join(astroAssetsDir, f), 'utf-8'))
  .join('\n')
  .toLowerCase();
check(cssFiles.includes('.hero-pill'), 'Compiled CSS includes theme-adaptive .hero-pill styles');
check(cssFiles.includes('.theme-switching'), 'Compiled CSS includes atomic .theme-switching transition suppressor');
check(
  !cssFiles.includes('transition:background-color .3s') &&
    !cssFiles.includes('transition: background-color 0.3s'),
  'Compiled CSS removes lagging body background-color transition',
);
check(
  /@media screen\{[^}]*html\.dark \.shiki/.test(cssFiles) ||
    !cssFiles.replace(/@media screen\{[\s\S]*?\}\}/g, '').includes('html.dark .shiki'),
  'Compiled CSS scopes html.dark .shiki inside @media screen for dark-mode printing',
);

// Verify zero stale Pagefind fragments in dist/pagefind and public/pagefind
const expectedMaxFragments = blogSlugs.length + projectSlugs.length;
for (const baseDir of [distDir, publicDir]) {
  const fragDir = path.join(baseDir, 'pagefind', 'fragment');
  const label = path.relative(process.cwd(), fragDir);
  const fragCount = fs.existsSync(fragDir)
    ? fs.readdirSync(fragDir).filter((f) => f.endsWith('.pf_fragment')).length
    : 0;
  check(
    fragCount > 0 && fragCount <= expectedMaxFragments,
    `${label} has fresh fragments only (${fragCount} <= ${expectedMaxFragments})`,
  );
}

// Verify critical inline dark-mode styles and color-scheme across all pages
for (const rel of htmlToScan) {
  const html = fs.readFileSync(path.join(distDir, rel), 'utf-8');
  check(
    html.includes('html.dark') && html.includes('#1c1914') && html.includes('#fdfcfa') && html.includes('color-scheme'),
    `${rel} includes both critical canvas colors and color-scheme`,
  );
  check(html.includes('bg-surface'), `${rel} uses unified bg-surface structured card containers`);
}

// Verify RSS uses real GitHub Pages domain (not example.github.io)
const rssXml = fs.readFileSync(path.join(distDir, 'rss.xml'), 'utf-8');
check(
  rssXml.includes('https://ye-jintao.github.io') && !rssXml.includes('example.github.io'),
  'dist/rss.xml uses https://ye-jintao.github.io (no example.github.io)',
);

// Verify jobStatus badge renders on Home & About, and 404 avoids low-contrast text-white on bg-accent
for (const [name, html] of [['Home', homeHtml], ['About', aboutHtml]]) {
  const { enabled, text } = siteConfig.jobStatus;
  const badge = html.match(/<div class="hero-badge [^"]*">\s*([^<]*)<\/div>/)?.[1].trim();
  check(badge === (enabled && text ? text : undefined), `${name} badge matches jobStatus`);
  if (html.includes('下载 PDF 简历') && !/^https?:/i.test(siteConfig.links.resumePdf)) {
    const file = path.join(distDir, siteConfig.links.resumePdf);
    check(fs.existsSync(file) && !fs.readFileSync(file).includes('Resume Placeholder'), `${name} links to a real résumé`);
  }
}
check(!aboutHtml.includes('示例占位'), 'About omits sample achievements');
check(!aboutHtml.includes('打印 / 导出本页'), 'About removes print button in favor of direct contact pills');
check(
  aboutHtml.includes(siteConfig.links.email) && aboutHtml.includes(siteConfig.links.github),
  'About hero displays email and GitHub contact pills',
);
const notFoundHtml = fs.readFileSync(path.join(distDir, '404.html'), 'utf-8');
check(!notFoundHtml.includes('bg-accent px-4 py-2 text-sm font-medium text-white'), '404 page primary button avoids low-contrast text-white');

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nStatic integrity, theme markup and Pagefind checks passed.');
