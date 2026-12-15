import fs from 'node:fs';
import path from 'node:path';

/**
 * Generates a valid minimal 1-page PDF placeholder at public/resume.pdf
 * so the "Download PDF Resume" link always works out of the box.
 */
const objects = [
  '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
  '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
  '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
];

const streamContent = [
  'BT',
  '/F1 18 Tf',
  '72 740 Td',
  '(Resume Placeholder / Personal CV) Tj',
  '/F1 11 Tf',
  '0 -32 Td',
  '(Replace personal-site/public/resume.pdf with your actual PDF resume.) Tj',
  '0 -20 Td',
  '(Also update personal details in personal-site/src/config/site.ts.) Tj',
  'ET',
].join('\n');

objects.push(
  `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'ascii')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
);

let pdf = '%PDF-1.4\n';
const offsets = [0];
for (const obj of objects) {
  offsets.push(Buffer.byteLength(pdf, 'ascii'));
  pdf += obj;
}

const xrefStart = Buffer.byteLength(pdf, 'ascii');
pdf += `xref\n0 ${objects.length + 1}\n`;
pdf += '0000000000 65535 f \n';
for (let i = 1; i < offsets.length; i++) {
  pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

const outPath = path.resolve('public', 'resume.pdf');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, Buffer.from(pdf, 'ascii'));
console.log(`Generated valid placeholder PDF: ${outPath}`);
