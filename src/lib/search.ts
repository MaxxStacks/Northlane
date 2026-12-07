import { live, idx, cur, off, shipTo } from './catalog';

export type SearchQ = { q: string; c: '' | number; sub: string; min: string; max: string; tab: string; cond: Set<string>; free: boolean; deal: boolean; shipok: boolean; stores: Set<number>; sort: string; view: string };
export const Q0 = (): SearchQ => ({ q: '', c: '', sub: '', min: '', max: '', tab: 'all', cond: new Set(), free: false, deal: false, shipok: false, stores: new Set(), sort: 'best', view: 'list' });
const SORT: Record<string, (a: any, b: any) => number> = { best: (a, b) => (b.promo ? 1 : 0) - (a.promo ? 1 : 0) || b.sold - a.sold, low: (a, b) => cur(a) + a.ship - cur(b) - b.ship, high: (a, b) => cur(b) - cur(a), ending: (a, b) => (a.end || 9e15) - (b.end || 9e15), newest: (a, b) => b.id - a.id, watch: (a, b) => b.watchers - a.watchers };

/** Listings matching a search. Ported from the prototype's flt(). */
export function filterListings(Q: SearchQ, dest: 'US' | 'CA', skipCat?: boolean, skipTab?: boolean): any[] {
  let r: any[] = live(); const q = Q.q.trim().toLowerCase();
  if (q) q.split(/\s+/).forEach(w => { r = r.filter(p => idx(p).includes(w)); });
  if (!skipCat) { if (Q.c !== '') r = r.filter(p => p.c === +Q.c); if (Q.sub) r = r.filter(p => p.sub === Q.sub); }
  if (!skipTab) { if (Q.tab === 'auc') r = r.filter(p => p.fmt === 'auc'); if (Q.tab === 'buy') r = r.filter(p => p.fmt === 'buy'); if (Q.tab === 'offer') r = r.filter(p => off(p)); }
  if (Q.min !== '') r = r.filter(p => cur(p) >= +Q.min); if (Q.max !== '') r = r.filter(p => cur(p) <= +Q.max);
  if (Q.cond.size) r = r.filter(p => Q.cond.has(p.cond)); if (Q.shipok) r = r.filter(p => shipTo(p, dest) != null); if (Q.free) r = r.filter(p => shipTo(p, dest) === 0); if (Q.deal) r = r.filter(p => p.was); if (Q.stores.size) r = r.filter(p => Q.stores.has(p.s));
  return r.sort(SORT[Q.sort]);
}
