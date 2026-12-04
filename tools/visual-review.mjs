import { chromium, devices } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const browser = await chromium.launch();
await mkdir('test-results/visual', { recursive: true });
for (const [name, options] of [['desktop', { viewport: { width: 1440, height: 1000 } }], ['mobile', { ...devices['iPhone 13'], defaultBrowserType: undefined }]]) {
  const page = await browser.newPage(options);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4174/lugareslegaisBC/', { waitUntil: 'networkidle' });
  await page.locator('.random-section').scrollIntoViewIfNeeded();
  await page.locator('img').evaluateAll(imgs => Promise.all(imgs.map(i => i.decode().catch(() => {}))));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `test-results/visual/${name}-viewport.png` });
  await page.screenshot({ path: `test-results/visual/${name}-home.png`, fullPage: true });
  const images = await page.locator('img').evaluateAll(imgs => imgs.map(i => ({ source: i.src, loaded: i.complete && i.naturalWidth > 0 })));
  console.log(JSON.stringify({ name, errors, images, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) }));
  await page.goto('http://127.0.0.1:4174/lugareslegaisBC/#/explorar');
  await page.getByRole('heading', { name: 'Bora explorar?', exact: true }).waitFor();
  await page.locator('.place-card').last().scrollIntoViewIfNeeded();
  await page.locator('img').evaluateAll(imgs => Promise.all(imgs.map(i => i.decode().catch(() => {}))));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `test-results/visual/${name}-catalog.png`, fullPage: true });
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
  await page.screenshot({ path: `test-results/visual/${name}-dark-viewport.png` });
  await page.screenshot({ path: `test-results/visual/${name}-dark.png`, fullPage: true });
  await page.close();
}
await browser.close();
