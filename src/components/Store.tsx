'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { watch as seedWatch, follow as seedFollow, saved as seedSaved, orders as seedOrders, st, pr, S, M } from '@/lib/catalog';
import { cartTotals, type CartItem, type Promo } from '@/lib/cart';

export type SearchQ = { q: string; c: '' | number; sub: string; min: string; max: string; tab: string; cond: Set<string>; free: boolean; deal: boolean; shipok: boolean; stores: Set<number>; sort: string; view: string };
export const Q0 = (): SearchQ => ({ q: '', c: '', sub: '', min: '', max: '', tab: 'all', cond: new Set(), free: false, deal: false, shipok: false, stores: new Set(), sort: 'best', view: 'list' });
/** The prototype's navigation actions, as pure state changes. */
export const searchActions = {
  cat: (c: '' | number, sub = '') => (q: SearchQ): SearchQ => ({ ...Q0(), sort: q.sort, view: q.view, c, sub }),
  deals: () => (q: SearchQ): SearchQ => ({ ...Q0(), view: q.view, deal: true }),
  tab: (t: string, onSearch: boolean) => (q: SearchQ): SearchQ => { const n = onSearch ? { ...q } : { ...Q0(), view: q.view }; n.tab = t; if (t === 'auc' && n.sort === 'best') n.sort = 'ending'; return n; },
  query: (text: string, c: '' | number) => (q: SearchQ): SearchQ => ({ ...Q0(), sort: q.sort === 'ending' ? 'best' : q.sort, view: q.view, q: text, c }),
};
type Ctx = {
  watch: Set<number>; follow: Set<number>; cartCount: number; credit: number;
  dest: 'US' | 'CA'; setDest(d: 'US' | 'CA'): void; cart: CartItem[]; promo: Promo; orders: any[];
  addItem(id: number, qty?: number, o?: { size?: string; v?: number; price?: number; note?: string }): void;
  addOffer(id: number, sid: number, price: number, note?: string): void;
  removeItem(k: string): void; changeQty(k: string, d: number): void; clip(code: string): boolean;
  placeOrder(ck: { ship: string; useCredit?: boolean }): { n: string; no: string; amt: number }[];
  showModal(node: ReactNode | null): void;
  /** Search filters are shared so the header, nav and results page act on one state, as in the prototype. */
  search: SearchQ; setSearch(f: (q: SearchQ) => SearchQ): void; saved: { q: string; c: '' | number }[]; saveSearch(q: string, c: '' | number): void;
  toggleWatch(id: number): void; toggleFollow(id: number): void; toast(msg: string): void;
};
const C = createContext<Ctx | null>(null);
export const useStore = () => { const c = useContext(C); if (!c) throw new Error('StoreProvider missing'); return c; };

/** Session state for the buyer. Seeded like the prototype; replaced by accounts and the database in milestone 3. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [watch, setWatch] = useState(() => new Set<number>(seedWatch));
  const [follow, setFollow] = useState(() => new Set<number>(seedFollow));
  const [cart, setCart] = useState<CartItem[]>([]);
  const [promo, setPromo] = useState<Promo>(null);
  const [credit, setCredit] = useState(6.4);
  const [orders, setOrders] = useState<any[]>(() => [...seedOrders]);
  const [modal, showModal] = useState<ReactNode | null>(null);
  const [dest, setDest] = useState<'US' | 'CA'>('US');
  const addItem = useCallback((id: number, qty = 1, o: { size?: string; v?: number; price?: number; note?: string } = {}) => setCart(cart => {
    const p = pr(id), size = o.size ?? (p.sizes ? 'M' : ''), v = o.v ?? 0, k = `${p.id}-${size}-${v}`, c = cart.find(x => x.k === k);
    return c ? cart.map(x => (x.k === k ? { ...x, qty: x.qty + qty, ...(o.price ? { price: o.price, note: o.note } : {}) } : x)) : [...cart, { k, id: p.id, qty, price: o.price || p.price, note: o.note, size, v }];
  }), []);
  const addOffer = useCallback((id: number, sid: number, price: number, note?: string) => setCart(cart => {
    const p = pr(id), k = `${p.id}-o${sid}`, c = cart.find(x => x.k === k);
    return c ? cart.map(x => (x.k === k ? { ...x, qty: x.qty + 1 } : x)) : [...cart, { k, id: p.id, qty: 1, price, note: note || 'sold by ' + st(sid).n, size: p.sizes ? 'M' : '', v: 0, sid: +sid }];
  }), []);
  const removeItem = useCallback((k: string) => setCart(c => c.filter(x => x.k !== k)), []);
  const changeQty = useCallback((k: string, d: number) => setCart(c => c.map(x => (x.k === k ? { ...x, qty: Math.max(1, x.qty + d) } : x))), []);
  const cartCount = cart.reduce((a, c) => a + c.qty, 0);
  const [saved, setSaved] = useState<{ q: string; c: '' | number }[]>(() => [...seedSaved]);
  const saveSearch = useCallback((q: string, c: '' | number) => setSaved(l => (l.some(x => x.q === q && x.c === c) ? l : [...l, { q, c }])), []);
  const [search, setSearchState] = useState<SearchQ>(Q0);
  const setSearch = useCallback((f: (q: SearchQ) => SearchQ) => setSearchState(f), []);
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = useCallback((m: string) => { setMsg(m); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 2800); }, []);
  const toggleWatch = useCallback((id: number) => setWatch(prev => { const n = new Set(prev); const had = n.has(id); had ? n.delete(id) : n.add(id); toast(had ? 'Removed from your watchlist' : 'Added to your watchlist'); return n; }), [toast]);
  const toggleFollow = useCallback((id: number) => setFollow(prev => { const n = new Set(prev); const had = n.has(id); had ? n.delete(id) : n.add(id); toast(had ? `${st(id).n} removed from your sellers` : `${st(id).n} saved to your sellers`); return n; }), [toast]);
  const clip = useCallback((code: string) => {
    const s = S.find((x: any) => x.coupons.some((c: any) => c.code === code)); if (!s) { toast('That code is not valid'); return false; }
    const c = s.coupons.find((c: any) => c.code === code); setPromo({ code, sid: s.id, pct: c.pct }); toast(`Coupon ${code} applied: ${c.pct}% off at ${s.n}`); return true;
  }, [toast]);
  /** Simulated order placement, as in the prototype: nothing is charged. */
  const placeOrder = (ck: { ship: string; useCredit?: boolean }) => {
    const t = cartTotals(cart, promo, dest, credit, ck), d = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), fresh: any[] = [];
    const done = t.g.map((g, i) => {
      const no = 'NL-' + (48210 + orders.length * 13 + i), amt = g.sub + g.ship + (ck.ship === 'exp' ? 12 : 0) + g.sub * .08;
      g.items.forEach(c => { fresh.unshift({ no, date: d, id: c.id, qty: c.qty, total: c.price * c.qty, status: 'Paid', fb: false }); c.p.stock = Math.max(0, c.p.stock - c.qty); c.p.sold += c.qty; });
      return { n: g.s.n as string, no, amt };
    });
    setOrders(o => [...fresh, ...o]); setCredit(c => +(c - (t.used || 0) + (t.sub - t.disc) * M.cash / 100).toFixed(2)); setPromo(null); setCart([]);
    return done;
  };
  useEffect(() => { if (!modal) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') showModal(null); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [modal]);
  const value = useMemo(() => ({ watch, follow, cartCount, credit, dest, setDest, cart, promo, orders, addItem, addOffer, removeItem, changeQty, clip, placeOrder, showModal, search, setSearch, saved, saveSearch, toggleWatch, toggleFollow, toast }), // eslint-disable-next-line react-hooks/exhaustive-deps
  [watch, follow, cart, promo, orders, credit, dest, search, setSearch, saved, saveSearch, toggleWatch, toggleFollow, toast]);
  return <C.Provider value={value}>{children}<div id="modal" className="modal" hidden={!modal}>{modal ? <div className="dlg" role="dialog" aria-modal="true">{modal}</div> : null}</div><div className="toast" role="status" hidden={!msg}>{msg}</div></C.Provider>;
}
