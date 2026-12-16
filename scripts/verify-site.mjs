import fs from 'node:fs';
import path from 'node:path';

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

const blogSlugs = fs.existsSync(blogSrcDir)
  ? fs
      .readdirSync(blogSrcDir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => f.replace(/\.md$/i, ''))
  : [];

const projectSlugs = fs.existsSync(projectSrcDir)
  ? fs
      .readdirSync(projectSrcDir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => f.replace(/\.md$/i, ''))
  : [];

const requiredFiles = [
  'index.html',
  'projects/index.html',
  'blog/index.html',
  'about/index.html',
  '404.html',
  'robots.txt',
  'resume.pdf',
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
const htmlToScan = [
  'index.html',
  'blog/index.html',
  'projects/index.html',
  'about/index.html',
  ...blogSlugs.map((slug) => `blog/${slug}/index.html`),
];
for (const rel of htmlToScan) {
  const html = fs.readFileSync(path.join(distDir, rel), 'utf-8');
  check(!html.includes('href="/categories'), `${rel} has zero dead /categories links`);
  check(!html.includes('href="/tags'), `${rel} has zero dead /tags links`);
}

const blogIndexHtml = fs.readFileSync(path.join(distDir, 'blog/index.html'), 'utf-8');
check(blogIndexHtml.includes('data-blog-tag'), 'Posts page keeps in-page tag filter buttons');

const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const aboutHtml = fs.readFileSync(path.join(distDir, 'about/index.html'), 'utf-8');
check(homeHtml.includes('YeJintao'), 'Homepage displays YeJintao');
check(homeHtml.includes('yejintao@tju.edu.cn'), 'Homepage displays yejintao@tju.edu.cn');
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
check(cssFiles.includes('#fdfcfa'), 'Compiled CSS includes lighter warm-white bg #fdfcfa');
check(cssFiles.includes('.hero-pill'), 'Compiled CSS includes theme-adaptive .hero-pill styles');
check(cssFiles.includes('.theme-switching'), 'Compiled CSS includes atomic .theme-switching transition suppressor');
check(
  !cssFiles.includes('transition:background-color .3s') &&
    !cssFiles.includes('transition: background-color 0.3s'),
  'Compiled CSS removes lagging body background-color transition',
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
const pagesForThemeCheck = [
  'index.html',
  'about/index.html',
  'blog/index.html',
  'projects/index.html',
  '404.html',
];
for (const rel of pagesForThemeCheck) {
  const html = fs.readFileSync(path.join(distDir, rel), 'utf-8');
  check(
    html.includes('html.dark') && html.includes('#1c1914') && html.includes('color-scheme'),
    `${rel} includes critical inline dark-mode theme styles and color-scheme`,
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
check(homeHtml.includes('正在关注 2027'), 'Homepage Hero renders jobStatus badge');
check(aboutHtml.includes('正在关注 2027'), 'About Hero renders jobStatus badge');
const notFoundHtml = fs.readFileSync(path.join(distDir, '404.html'), 'utf-8');
check(!notFoundHtml.includes('bg-accent px-4 py-2 text-sm font-medium text-white'), '404 page primary button avoids low-contrast text-white');

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nAll site integrity, theme-flicker, Pagefind & UI consistency checks passed!');
