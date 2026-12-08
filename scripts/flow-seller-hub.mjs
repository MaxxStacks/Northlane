// Side-by-side behaviour check for the seller hub: runs the same actions in the prototype and the app
// and compares the screen after each. Usage: BASE=http://localhost:3000 node scripts/flow-seller-hub.mjs
import { chromium } from 'playwright-core'; import pixelmatch from 'pixelmatch'; import { PNG } from 'pngjs'; import path from 'node:path'; import fs from 'node:fs';
// When the app is password-protected, pass the admin password: PASSWORD=... (it also opens the rest of the site).
const CREDS = process.env.PASSWORD ? { username: 'x', password: process.env.PASSWORD } : undefined;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);
const errs = []; const CSS = '#tick,[data-end],[data-bid],[data-bids],[data-lvw],[data-lvo],[data-lvs],[data-ago],#lv-chat>*,video,.toast{visibility:hidden!important}*{animation:none!important;transition:none!important;caret-color:transparent!important}';
const mk = async url => { const pg = await b.newPage({ viewport: { width: 1440, height: 1700 }, httpCredentials: CREDS }); pg.on('pageerror', e => errs.push(e.message)); await pg.goto(url, { waitUntil: 'networkidle' }); await pg.addStyleTag({ content: CSS }); return pg; };
const a = await mk('file://' + path.resolve('reference/prototype/index.html') + '#hub'), n = await mk((process.env.BASE || 'http://localhost:3000') + '/seller'), both = [a, n];
const each = async f => { for (const p of both) await f(p); };
let k = 0; const cmp = async name => { await each(p => p.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); })); await new Promise(r => setTimeout(r, 600)); await each(p => p.addStyleTag({ content: CSS })); const [x, y] = await Promise.all(both.map(async p => PNG.sync.read(await p.screenshot()))); const d = pixelmatch(x.data, y.data, null, x.width, x.height, { threshold: 0.1 }); const pct = 100 * d / (x.width * x.height); if (pct >= .5) { k++; fs.mkdirSync('.visual', { recursive: true }); fs.writeFileSync(`.visual/hub${k}-a.png`, PNG.sync.write(x)); fs.writeFileSync(`.visual/hub${k}-b.png`, PNG.sync.write(y)); } ok(`${name}: ${pct.toFixed(3)}% differing${pct >= .5 ? ' -> hub' + k : ''}`, pct < 0.5); };
const tab = t => each(p => p.locator('.tabs button', { hasText: new RegExp('^' + t + '$') }).click());

const click = (sel, opt) => each(p => p.locator(sel, opt).first().click());
await tab('Shopify sync'); await cmp('sync tab');
await tab('Plan and fees'); await click('button', { hasText: 'Switch to Starter' }); await cmp('Starter plan'); await tab('Live selling'); await cmp('live selling locked on Starter');
await tab('Listing audit'); await click('button', { hasText: 'Fix all listings' }); await cmp('audit after fix all (Starter limit)');
await click('button', { hasText: 'Apply fixes' }); await cmp('no fixes left -> plan tab');
await click('button', { hasText: 'Switch to Premier' }); await cmp('Premier plan');
await tab('Listing audit'); await click('button', { hasText: 'Fix all listings' }); await cmp('audit after unlimited fixes');
await tab('Insights'); await cmp('insights unlocked');
await each(async p => { await p.locator('#ex-b').fill('Commuter pack with padded laptop sleeve'); await p.locator('#ex-b').press('Enter'); }); await click('button', { hasText: 'Apply version B' }); await cmp('experiment started and applied');
await tab('Fee calculator'); await each(async p => { await p.locator('#ca-price').fill('120'); await p.locator('#ca-cost').fill('41.5'); await p.locator('#ca-ship').fill('8'); await p.locator('#ca-pr').check(); await p.locator('#ca-cr').check(); await p.locator('#ca-t').fill('40'); }); await cmp('calculator custom price');
await each(p => p.locator('#ca-p').selectOption({ index: 2 })); await cmp('calculator from a listing'); await click('button', { hasText: 'Set this listing to' }); await cmp('listing price set from calculator');
await tab('Listings'); await each(p => p.locator('.swi[aria-label^="Promote"]').nth(1).click()); await click('button', { hasText: 'Mark down 10%' }); await each(p => p.locator('button', { hasText: 'Clearance auction' }).nth(2).click()); await each(p => p.locator('.swi[aria-label^="List "]').nth(3).click()); await cmp('listings: promote, mark down, clearance, unlist');
await each(p => p.locator('td button.a.b').first().click()); await cmp('you-pocket link opens calculator');
await tab('Promotions'); await each(async p => { await p.locator('#cp-c').fill('spring20'); await p.locator('#cp-p').fill('20'); await p.locator('#cp-p').press('Enter'); }); await click('.swi[aria-label="Volume pricing"]'); await each(async p => { await p.locator('#af-r').fill('15'); await p.locator('#af-r').blur(); }); await each(p => p.locator('select[aria-label=Boost]').first().selectOption('5')); await click('button', { hasText: 'Get featured' }); await cmp('promotions: coupon, volume, creator rate, boost, featured');
await tab('Storefront'); await each(async p => { await p.locator('#sf-a').fill('Free repairs for life'); await p.locator('#sf-h').selectOption({ index: 2 }); await p.locator('form button', { hasText: 'Save storefront' }).click(); await p.locator('#tk-m').fill('Spring colours are in\nShips in one business day'); await p.locator('form button', { hasText: 'Save ticker' }).click(); await p.locator('#up-p').selectOption({ index: 1 }); await p.locator('#up-o').fill('20'); await p.locator('#up-o').blur(); await p.locator('#sp-t').fill('Free strap with any pack'); await p.locator('#sp-d').fill('Added automatically at checkout'); await p.locator('#sp-d').press('Enter'); }); await cmp('storefront tools saved');
await click('a', { hasText: 'Preview seller page' }); await n.waitForSelector('.shd'); await cmp('seller page reflects ticker, coupon, promotion, featured listing');
await each(p => p.locator('.g article a.t-t').nth(1).click()); await n.waitForSelector('.lp'); await cmp('listing reflects upsell and coupon');
await a.evaluate(() => { location.hash = '#hub'; }); await n.evaluate(() => window.next.router.push('/seller')); await n.waitForSelector('.tabs');
await tab('Features'); await click('.swi[aria-label="Ships to Canada"]'); await each(async p => { await p.locator('#sh-dom').fill('9.5'); await p.locator('#sh-dom').blur(); }); await click('.swi[aria-label="Best offers"]'); await click('.swi[aria-label="Klarna"]'); await cmp('features: shipping, tools, payments');
await tab('Messages'); await click('.swi[aria-label="Forward messages to email"]'); await cmp('messages: forwarding off');
await tab('Reviews and questions'); await click('button', { hasText: 'Import 214 reviews' }); await click('.swi[aria-label="Publish reviews to my store"]'); await cmp('reviews imported');
await tab('Live selling'); await each(async p => { await p.locator('#lv-title').fill('Spring packs, first look'); await p.locator('#lv-d').fill('15'); await p.locator('form button', { hasText: 'Go live now' }).click(); }); await cmp('live: on air');
await click('button', { hasText: 'Show this now' }); await click('button', { hasText: 'Flash deal' }); await each(async p => { await p.locator('#lv-in').fill('Welcome in, ask anything'); await p.locator('#lv-in').press('Enter'); }); await cmp('live: pinned next product, flash deal');
await click('a', { hasText: 'Open the buyer view' }); await n.waitForSelector('.lv'); await cmp('buyer view of the seller show');
await a.evaluate(() => { location.hash = '#hub'; }); await n.evaluate(() => window.next.router.push('/seller')); await n.waitForSelector('.tabs');
await click('button', { hasText: 'End show' }); await cmp('live: show ended with summary');
console.log('errors:', errs.length, errs.slice(0, 3)); await b.close();
