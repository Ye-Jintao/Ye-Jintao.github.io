import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright-core';

const base = (process.env.BASE_PATH || '/').replace(/\/+$/, '');
const entries = JSON.parse(readFileSync('dist/search-index.json', 'utf8'));
const routes = [
  ...['/', '/about/', '/blog/', '/projects/', '/404.html'].map(path => base + path),
  ...entries.map(item => item.url),
];
const server = await preview({ server: { host: '127.0.0.1', port: 4783 }, logLevel: 'error' });
let browser;
try {
  if (process.env.BROWSER_CHANNEL) {
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  } else {
    try {
      browser = await chromium.launch({ channel: 'chrome' });
    } catch {
      browser = await chromium.launch({ channel: 'msedge' });
    }
  }
  const page = await browser.newPage({
    baseURL: `http://127.0.0.1:${server.port}`,
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
  });
  const errors = [];
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));

  for (const route of routes) {
    const response = await page.goto(route);
    if (!response.ok() && !route.endsWith('/404.html')) errors.push(`${route} HTTP ${response.status()}`);
    await page.waitForSelector('#theme-toggle-btn');
    const issues = await page.evaluate(async () => {
      const root = document.documentElement;
      const button = document.querySelector('#theme-toggle-btn');
      const hero = document.querySelector('.site-hero');
      const card = document.querySelector('main .bg-surface');
      const header = document.querySelector('body > header');
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      const issues = new Set();
      if (getComputedStyle(hero).borderBottomWidth !== '0px') issues.add('hero divider');
      if (getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)') {
        issues.add('second opaque page background');
      }
      // Include consecutive frames so a previous switch cannot re-enable transitions too soon.
      for (const dark of [false, true, false, true]) {
        button.click();
        await frame();
        const palette = getComputedStyle(root);
        if (palette.colorScheme !== (dark ? 'dark' : 'light')) issues.add('wrong color scheme');
        const titleColor = getComputedStyle(hero).color.match(/\d+/g);
        if ((Number(titleColor[0]) > 128) !== dark) issues.add('mixed theme on banner');
        for (const element of [root, header, card]) {
          const rgb = getComputedStyle(element).backgroundColor.match(/\d+/g);
          if ((Number(rgb[0]) < 128) !== dark) issues.add(`mixed theme on ${element.tagName}`);
        }
        if (document.getAnimations().some(a => /color|shadow/.test(a.transitionProperty))) {
          issues.add('delayed color transition');
        }
      }
      await frame();
      await frame();
      if (root.classList.contains('theme-switching')) issues.add('hover transitions still disabled');
      return [...issues];
    });
    for (const issue of issues) errors.push(`${route} ${issue}`);
    await page.setViewportSize({ width: 320, height: 740 });
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) {
      errors.push(`${route} horizontal overflow at 320px`);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  await page.goto(base + '/');
  await page.locator('#theme-toggle-btn').click();
  await page.reload();
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), 'light');
  await page.locator('#theme-toggle-btn').click();
  await page.locator('#open-search-btn').click();
  if (entries.length) {
    await page.locator('#search-input').fill(entries[0].title);
    await page.locator('#search-results a').first().waitFor();
  }
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'open-search-btn');
  await page.setViewportSize({ width: 375, height: 780 });
  await page.locator('#mobile-menu-btn').click();
  await page.locator('#mobile-menu').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#mobile-menu').isVisible(), false);
  await page.goto(base + '/about/');
  await page.emulateMedia({ media: 'print' });
  const ink = await page.locator('main section p').first().evaluate(el => getComputedStyle(el).color);
  if (Number(ink.match(/\d+/)[0]) > 128) errors.push('pale text when printing in dark mode');
  assert.deepEqual(errors, []);
  console.log(`Passed theme and layout checks on ${routes.length} routes, search, mobile menu and résumé print checks.`);
} finally {
  await browser?.close();
  await server.stop();
}
