import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
let failures = 0;

function check(cond, msg) {
  if (cond) {
    console.log(`PASS: ${msg}`);
  } else {
    console.error(`FAIL: ${msg}`);
    failures++;
  }
}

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
  'blog/taleq-scalable-icmh/index.html',
  'blog/igda-inr-icmh/index.html',
  'blog/human-image-compression-2025-2026-survey/index.html',
  'blog/blog-writing-and-deploy-guide/index.html',
];

for (const rel of requiredFiles) {
  const full = path.join(distDir, rel);
  const exists = fs.existsSync(full) && fs.statSync(full).size > 0;
  check(exists, `dist/${rel} exists and is non-empty`);
}

check(fs.existsSync(path.join(distDir, '.nojekyll')), 'dist/.nojekyll exists for GitHub Pages');
check(
  fs.existsSync(path.resolve('.github/workflows/deploy.yml')),
  '.github/workflows/deploy.yml exists',
);

// Homepage redesigned structure check
const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
check(homeHtml.includes('site-hero--home'), 'Homepage renders atmospheric full-bleed Hero');
check(homeHtml.includes('heatmap-cell'), 'Homepage renders Activity Heatmap');
check(homeHtml.includes('Pinned'), 'Homepage renders Pinned section');

// Compiled CSS warm palette check
const astroAssetsDir = path.join(distDir, '_astro');
const cssFiles = fs
  .readdirSync(astroAssetsDir)
  .filter((f) => f.endsWith('.css'))
  .map((f) => fs.readFileSync(path.join(astroAssetsDir, f), 'utf-8'))
  .join('\n')
  .toLowerCase();

check(cssFiles.includes('#faf8f5'), 'Compiled CSS includes warm parchment light bg #faf8f5');
check(cssFiles.includes('#1c1914'), 'Compiled CSS includes roasted espresso dark bg #1c1914');
check(cssFiles.includes('#8b4513'), 'Compiled CSS includes saddle amber light accent #8b4513');
check(cssFiles.includes('#e0a050'), 'Compiled CSS includes burnished gold dark accent #e0a050');
check(!cssFiles.includes('#0f766e'), 'Old cold teal #0f766e completely removed from CSS');

// 1. TALEQ ($...$) KaTeX check
const taleqHtml = fs.readFileSync(
  path.join(distDir, 'blog/taleq-scalable-icmh/index.html'),
  'utf-8',
);
const taleqKatexCount = (taleqHtml.match(/class="katex"/g) || []).length;
check(taleqKatexCount >= 25, `TALEQ renders >= 25 KaTeX blocks (got ${taleqKatexCount})`);
check(!taleqHtml.includes('language-math'), 'TALEQ has no unprocessed language-math tags');

// 2. IGDA-ICMH (\(...\) and \[...\]) KaTeX check
const igdaHtml = fs.readFileSync(
  path.join(distDir, 'blog/igda-inr-icmh/index.html'),
  'utf-8',
);
const igdaKatexCount = (igdaHtml.match(/class="katex"/g) || []).length;
check(igdaKatexCount >= 25, `IGDA-ICMH renders >= 25 KaTeX blocks (got ${igdaKatexCount})`);

const proseMatch = igdaHtml.match(/<div class="article-prose">([\s\S]*?)<\/div>\s*<!-- Previous/);
const igdaProse = proseMatch ? proseMatch[1] : igdaHtml;
check(!igdaProse.includes('\\['), 'IGDA-ICMH prose has zero leftover "\\[" delimiters');
check(!igdaProse.includes('\\('), 'IGDA-ICMH prose has zero leftover "\\(" delimiters');

// 3. 2025-2026 Survey wide table wrappers check
const surveyHtml = fs.readFileSync(
  path.join(distDir, 'blog/human-image-compression-2025-2026-survey/index.html'),
  'utf-8',
);
const tableCount = (surveyHtml.match(/class="table-wrapper"/g) || []).length;
check(tableCount >= 5, `Survey renders >= 5 responsive table-wrapper containers (got ${tableCount})`);

// 4. Guide post Mermaid + Shiki check
const guideHtml = fs.readFileSync(
  path.join(distDir, 'blog/blog-writing-and-deploy-guide/index.html'),
  'utf-8',
);
check(guideHtml.includes('class="mermaid"'), 'Guide post preserves raw Mermaid block');
check(guideHtml.includes('class="shiki'), 'Guide post renders Shiki syntax-highlighted code blocks');

// 5. Search JSON validity
const searchJson = JSON.parse(
  fs.readFileSync(path.join(distDir, 'search-index.json'), 'utf-8'),
);
check(
  Array.isArray(searchJson) && searchJson.length >= 7,
  `search-index.json has >= 7 indexed posts/projects (got ${searchJson.length})`,
);

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nAll redesigned site & github.io checks passed!');
