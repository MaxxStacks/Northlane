import { SHOWS, LVC, LVQ, NAMES, pr, flashOn } from './catalog';

export const livePrice = (sh: any, p: any) => +(p.price * (1 - (sh.off + (flashOn(sh) ? 5 : 0)) / 100)).toFixed(2);
export const ago = (t: number) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'moments ago' : m + ' min ago'; };

/**
 * Simulated audience for live shows, ported from the prototype: every 3.5 s viewers drift, the sample
 * show plays its scripted chat, and seller-started shows get questions and orders. Replaced by real
 * streaming and chat later. One timer for the whole app; components subscribe to re-render.
 */
const subs = new Set<() => void>();
let started = false, lvt = 0, lvn = 3;
function tick() {
  lvt++;
  SHOWS.filter((x: any) => x.on).forEach((sh: any) => {
    sh.viewers = Math.max(8, sh.viewers + Math.floor(Math.random() * (sh.sample ? 40 : 22)) - (sh.sample ? 20 : 4)); sh.peak = Math.max(sh.peak || 0, sh.viewers);
    if (sh.sample) { if (lvn < LVC.length) sh.chat.push(LVC[lvn++]); }
    else { if (lvt % 2 === 0) sh.chat.push([NAMES[(lvt + sh.chat.length) % 8], LVQ[(lvt / 2 + sh.chat.length) % LVQ.length | 0]]); if (lvt % 2 === 1) { sh.orders++; sh.sales = +(sh.sales + livePrice(sh, pr(sh.pin))).toFixed(2); } }
  });
  subs.forEach(f => f());
}
export function subscribeLive(f: () => void) {
  subs.add(f);
  if (!started && typeof window !== 'undefined') { started = true; setInterval(tick, 3500); }
  return () => { subs.delete(f); };
}
