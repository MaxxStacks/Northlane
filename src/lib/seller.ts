import { DIM, M, rsum } from './catalog';

/** Seller-side rules ported from the prototype. Sample rates and limits. */
export const FX: [string, string, string][] = [['auc', 'Auctions', 'Run timed auctions with a Buy it now price on any listing.'], ['offers', 'Best offers', 'Let buyers send offers. Listings show “or Best Offer”.'], ['video', 'Product videos', 'Show a video in the photo gallery of your listings.'], ['qa', 'Buyer questions', 'Public questions and answers on your listings.'], ['alerts', 'Follower alerts', 'Tell followers when you add a listing or drop a price.']];
export const PERK: Record<string, string[]> = { Starter: ['Unlimited listings', 'Auctions and best offers', 'Pay-later options at checkout'], Pro: ['Everything in Starter', 'Promoted listings', 'Product videos', 'Follower alerts'], Premier: ['Everything in Pro', 'Priority in Best match', 'One featured placement a month', 'Dedicated onboarding'] };

/** Listing audit: seven checks worth 100 points. Each check is [name, passed, points, advice]. */
export function audit(p: any): { score: number; checks: [string, boolean, number, string][] } {
  const tl = p.t.length;
  const c: [string, boolean, number, string][] = [['Title', tl >= 40 && tl <= 80, 20, tl < 40 ? `${tl} characters. Aim for 40 to 80, with the material and a key spec.` : 'Runs past 80 characters and gets cut off in search.'], ['Description', p.descLen >= 300, 20, `${p.descLen} characters. Listings with 300 or more convert better.`], ['Photos', p.im.length >= 3, 20, `${p.im.length} photo${p.im.length > 1 ? 's' : ''}. Add at least 3, including one in use.`], ['GTIN', !p.noGtin, 10, 'Missing on the product. Search engines and AI assistants match on it.'], ['Item specifics', p.specOk, 10, 'Material, dimensions or weight are missing.'], ['Video', !!p.vid, 10, 'None in the gallery yet.'], ['Reviews', rsum(p).t >= 10, 10, 'Fewer than 10 reviews. Import the reviews from your own store.']];
  return { score: c.reduce((a, x) => a + (x[1] ? x[2] : 0), 0), checks: c };
}
export const sugTitle = (p: any) => { const dm = DIM[p.sub] || [], t = p.t.split(',')[0]; return (t + ', ' + (dm[2] || p.sub) + ', ' + (p.sizes ? 'Sizes S to XL' : dm[0] || p.sub)).slice(0, 80); };
export function applyFix(p: any) { const a = audit(p).checks; if (!a[0]![1]) p.t = sugTitle(p); p.descLen = Math.max(p.descLen, 420); p.noGtin = false; p.specOk = true; }

export type Calc = { pid: number; price: number; cost: number; ship: number; promo: boolean; creator: boolean; proc: number; target: number };
/** Price to list at so the seller pockets `target` after every fee. */
export function listAt(s: any, o: Calc, target: number) {
  const pl = M.plans[s.plan], pct = (pl.rate + (o.promo ? M.ad : 0) + (o.creator ? s.aff.rate : 0) + o.proc) / 100, fixed = .3 + (+o.ship || 0) + (+o.cost || 0);
  return pct < 1 ? (target + fixed) / (1 - pct) : 0;
}
/** Slideshow video made in the browser from a listing's photos. Returns a blob URL, or null where the browser cannot record. */
export async function generateVideo(p: any): Promise<string | null> {
  try {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
    const imgs = (await Promise.all(p.im.slice(0, 4).map((k: string) => new Promise<HTMLImageElement | null>(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = `/img/${k}.jpg`; })))).filter(Boolean) as HTMLImageElement[];
    if (!imgs.length) return null;
    const c = document.createElement('canvas'); c.width = c.height = 480;
    const x = c.getContext('2d')!, rec = new MediaRecorder(c.captureStream(25)), ch: Blob[] = [], per = 1500, t0 = performance.now();
    rec.ondataavailable = e => ch.push(e.data);
    return await new Promise(res => {
      rec.onstop = () => res(URL.createObjectURL(new Blob(ch, { type: rec.mimeType || 'video/webm' })));
      rec.start();
      (function f() { const t = performance.now() - t0, im = imgs[Math.min(imgs.length - 1, Math.floor(t / per))]!, z = 1 + ((t % per) / per) * .1, s = Math.min(430 / im.width, 430 / im.height) * z, w = im.width * s, h = im.height * s; x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 480); x.drawImage(im, (480 - w) / 2, (480 - h) / 2, w, h); if (t < per * Math.max(2, imgs.length)) requestAnimationFrame(f); else rec.stop(); })();
    });
  } catch { return null; }
}
