import { pr, st, sc, usd, DN } from './catalog';

export type CartItem = { k: string; id: number; qty: number; price: number; note?: string; size: string; v: number; sid?: number };
export type Promo = { code: string; sid: number; pct: number } | null;
type Dest = 'US' | 'CA';

/** Shipping for one seller's part of the cart. Ported from the prototype's grpShip. */
function groupShip(s: any, sub: number, items: any[], dest: Dest) {
  if (!s.shipTo[dest] || s.incl) return 0;
  return sc(s) === dest ? (sub >= s.freeOver ? 0 : s.dom) : +(s.intl + Math.max(...items.map(c => [4, 0, 8, 2, 2][c.p.c]!))).toFixed(2);
}
/** Cart lines grouped by seller, with volume pricing, coupon and shipping per group. */
export function cartGroups(cart: CartItem[], promo: Promo, dest: Dest, plus = false) {
  const g = new Map<number, any[]>();
  cart.forEach(c => { const p = pr(c.id), k = c.sid || p.s; if (!g.has(k)) g.set(k, []); g.get(k)!.push({ ...c, p }); });
  return [...g].map(([sid, items]) => {
    const s = st(sid), sub = items.reduce((a, c) => a + c.price * c.qty, 0), vol = s.vol ? items.reduce((a, c) => a + c.price * c.qty * (c.qty >= 3 ? .1 : c.qty >= 2 ? .05 : 0), 0) : 0;
    const cp = promo && promo.sid === s.id ? (sub - vol) * promo.pct / 100 : 0, ship = plus ? 0 : groupShip(s, sub, items, dest);
    return { s, items, sub, ship, disc: vol + cp };
  });
}
export function cartTotals(cart: CartItem[], promo: Promo, dest: Dest, credit: number, ck: { ship?: string; useCredit?: boolean } = {}, plus = false) {
  const g = cartGroups(cart, promo, dest, plus), sub = g.reduce((a, x) => a + x.sub, 0), disc = g.reduce((a, x) => a + x.disc, 0);
  const ship = g.reduce((a, x) => a + x.ship, 0) + (ck.ship === 'exp' ? g.length * 12 : 0), tax = (sub - disc) * .08, pre = sub - disc + ship + tax, used = ck.useCredit ? Math.min(credit, pre) : 0;
  return { g, sub, disc, ship, tax, used, total: pre - used };
}
export function shipNote(g: any, dest: Dest, plus = false) {
  const s = g.s, home = sc(s) === dest;
  return plus ? 'Shipping included with Plus' : s.incl ? 'Shipping included by this seller' : g.ship ? (home ? `Approx. shipping ${usd(g.ship)}. Add ${usd(s.freeOver - g.sub)} from this seller and shipping is included.` : `Approx. shipping ${usd(g.ship)} to ${DN[dest]}. Duties may apply.`) : 'Shipping included from this seller';
}
