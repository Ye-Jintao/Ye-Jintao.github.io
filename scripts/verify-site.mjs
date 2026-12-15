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
  'categories/index.html',
  'projects/index.html',
  'blog/index.html',
  'about/index.html',
  'tags/index.html',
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

const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const aboutHtml = fs.readFileSync(path.join(distDir, 'about/index.html'), 'utf-8');

check(homeHtml.includes('YeJintao'), 'Homepage displays author YeJintao');
check(homeHtml.includes('yejintao@tju.edu.cn'), 'Homepage displays email yejintao@tju.edu.cn');
check(!homeHtml.includes('Your Name'), 'Homepage has no leftover "Your Name" placeholder');
check(!homeHtml.includes('your.email@example.com'), 'Homepage has no leftover placeholder email');

check(aboutHtml.includes('YeJintao'), 'About page displays YeJintao');
check(aboutHtml.includes('yejintao@tju.edu.cn'), 'About page displays yejintao@tju.edu.cn');
check(aboutHtml.includes('sm:grid-cols-3'), 'About page preserves 3-column skills matrix');
check(aboutHtml.includes('border-l-2'), 'About page preserves vertical experience timeline');
check(!aboutHtml.includes('Your Name'), 'About page has no leftover "Your Name" placeholder');

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nAll profile & structured resume checks passed!');
