import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const blogSrcDir = path.resolve('src/content/blog');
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

const requiredFiles = [
  'index.html',
  'projects/index.html',
  'blog/index.html',
  'about/index.html',
  'resume.pdf',
  'search-index.json',
  'rss.xml',
  'pagefind/pagefind.js',
  ...blogSlugs.map((slug) => `blog/${slug}/index.html`),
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
check(aboutHtml.includes('sm:grid-cols-3') && aboutHtml.includes('border-l-2'), 'About page preserves rich structured layout');

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nAll navigation cleanup & in-page tag filter checks passed!');
