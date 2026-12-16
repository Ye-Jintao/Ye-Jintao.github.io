import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function hasValidResumePdf(url: string): boolean {
  if (!url) return false;
  if (/^https?:\/\//i.test(url)) return true;
  const cleanRel = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\/+/, '');
  if (!cleanRel) return false;
  const file = join(process.cwd(), 'public', cleanRel);
  if (!existsSync(file)) return false;
  const pdf = readFileSync(file);
  return (
    pdf.subarray(0, 5).toString() === '%PDF-' &&
    !pdf.includes('Resume Placeholder / Personal CV')
  );
}
