import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const distPagefind = path.join(distDir, 'pagefind');
const publicPagefind = path.resolve('public', 'pagefind');

console.log('[pagefind] Indexing static site in dist/ ...');
if (fs.existsSync(distPagefind)) {
  fs.rmSync(distPagefind, { recursive: true, force: true });
}
execSync('npx pagefind --site dist', { stdio: 'inherit' });

if (fs.existsSync(distPagefind)) {
  fs.rmSync(publicPagefind, { recursive: true, force: true });
  fs.cpSync(distPagefind, publicPagefind, { recursive: true, force: true });
  console.log('[pagefind] Synced dist/pagefind -> public/pagefind for local dev search.');
}
