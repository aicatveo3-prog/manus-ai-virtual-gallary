import { chromium } from 'playwright';

console.log('launching');
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});
console.log('launched');
const page = await browser.newPage();
page.setDefaultTimeout(10000);
page.setDefaultNavigationTimeout(10000);
console.log('goto');
await page.goto('http://localhost:3000/gallery/1', { waitUntil: 'commit', timeout: 10000 });
console.log('url', page.url());
await page.waitForTimeout(2000);
console.log('text', (await page.locator('body').innerText().catch((error) => `ERR:${error.message}`)).slice(0, 200));
console.log('canvas', await page.locator('canvas').count().catch(() => -1));
await browser.close();
console.log('done');
