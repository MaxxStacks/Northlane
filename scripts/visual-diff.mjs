// Pixel comparison of the Next.js build against the reference prototype.
// Usage: start the app (npm run start), then: npm run visual [-- --base http://localhost:3000]
// Writes prototype, app and diff PNGs to .visual/ and prints the share of differing pixels per page.
import { chromium } from 'playwright-core';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import fs from 'node:fs';
import path from 'node:path';
// When the app is password-protected, pass the admin password: PASSWORD=... (it also opens the rest of the site).
const CREDS = process.env.PASSWORD ? { username: 'x', password: process.env.PASSWORD } : undefined;

const base = process.argv.includes('--base') ? process.argv[process.argv.indexOf('--base') + 1] : 'http://localhost:3000';
const proto = 'file://' + path.resolve('reference/prototype/index.html');
// [name, prototype hash, app path]. Add a row when a page is ported.
const PAGES = [
  ['admin', '#admin', '/admin'],
  ['seller-hub', '#hub', '/seller'],
  ['live', '#live', '/live'],
  ['creators', '#creators', '/creators'],
  ['picks', '#picks', '/picks'],
  ['sell', '#sell', '/sell'],
  ['help', '#help', '/help'],
  ['case-new', '#support-case', '/help/case'],
  ['bundles', '#bundles', '/bundles'],
  ['account', '#account', '/account'],
  ['cart-empty', '#cart', '/cart'],
  ['search', '#search', '/search'],
  ['stores', '#stores', '/stores'],
  ['home', '#home', '/'],
  ['item-buy', '#item-2', '/item/2'],
  ['item-auction', '#item-13', '/item/13'],
  ['item-own-store', '#item-40', '/item/40'],
  ['item-apparel', '#item-61', '/item/61'],
  ['store-northfold-packs', '#store-northfold-packs', '/store/northfold-packs'],
  ['store-meridian-time', '#store-meridian-time', '/store/meridian-time'],
  ['store-tidewater-athletic', '#store-tidewater-athletic', '/store/tidewater-athletic'],
];
const WIDTHS = [1440, 390];
// Time-driven nodes are hidden on both sides so they do not count as differences.
const MASK = '#tick,[data-end],[data-bid],[data-bids],[data-lvw],[data-lvo],[data-lvs],[data-ago],#lv-chat>*,video,.cd{visibility:hidden!important}*{animation:none!important;transition:none!important;caret-color:transparent!important}';

const out = '.visual'; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
let worst = 0;
for (const w of WIDTHS) for (const [name, hash, route] of PAGES) {
  const shots = [];
  for (const url of [proto + hash, base + route]) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, httpCredentials: CREDS });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: MASK });
    await page.evaluate(async () => { document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); await document.fonts.ready; await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); });
    shots.push(PNG.sync.read(await page.screenshot({ fullPage: true })));
    await page.close();
  }
  const [a, b] = shots, W = Math.min(a.width, b.width), H = Math.min(a.height, b.height);
  const crop = p => { const c = new PNG({ width: W, height: H }); PNG.bitblt(p, c, 0, 0, W, H, 0, 0); return c; };
  const A = crop(a), B = crop(b), D = new PNG({ width: W, height: H });
  const n = pixelmatch(A.data, B.data, D.data, W, H, { threshold: 0.1 });
  const pct = (100 * n / (W * H));
  worst = Math.max(worst, pct, a.height === b.height ? 0 : 100);
  for (const [k, p] of [['prototype', a], ['app', b], ['diff', D]]) fs.writeFileSync(`${out}/${name}-${w}-${k}.png`, PNG.sync.write(p));
  console.log(`${name} @${w}px  height ${a.height} vs ${b.height}  differing pixels ${pct.toFixed(3)}%`);
}
await browser.close();
process.exit(worst > 0.5 ? 1 : 0);
