'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { watch as seedWatch, follow as seedFollow, saved as seedSaved, orders as seedOrders, alerts as seedAlerts, lists as seedLists, second as seedSecond, cases as seedCases, leads as seedLeads, st, pr, S, M } from '@/lib/catalog';
import { Q0, type SearchQ } from '@/lib/search';
export { Q0, type SearchQ };
import { cartTotals, type CartItem, type Promo } from '@/lib/cart';

/** The prototype's navigation actions, as pure state changes. */
export const searchActions = {
  cat: (c: '' | number, sub = '') => (q: SearchQ): SearchQ => ({ ...Q0(), sort: q.sort, view: q.view, c, sub }),
  deals: () => (q: SearchQ): SearchQ => ({ ...Q0(), view: q.view, deal: true }),
  tab: (t: string, onSearch: boolean) => (q: SearchQ): SearchQ => { const n = onSearch ? { ...q } : { ...Q0(), view: q.view }; n.tab = t; if (t === 'auc' && n.sort === 'best') n.sort = 'ending'; return n; },
  query: (text: string, c: '' | number) => (q: SearchQ): SearchQ => ({ ...Q0(), sort: q.sort === 'ending' ? 'best' : q.sort, view: q.view, q: text, c }),
};
export type Creator = { h: string; code: string; picks: number[]; clicks: number; sales: number; earn: number; link: number };
type Ctx = {
  watch: Set<number>; follow: Set<number>; cartCount: number; credit: number;
  dest: 'US' | 'CA'; setDest(d: 'US' | 'CA'): void; cart: CartItem[]; promo: Promo; orders: any[];
  addItem(id: number, qty?: number, o?: { size?: string; v?: number; price?: number; note?: string }): void;
  addOffer(id: number, sid: number, price: number, note?: string): void;
  removeItem(k: string): void; changeQty(k: string, d: number): void; clip(code: string): boolean;
  placeOrder(ck: { ship: string; useCredit?: boolean }): { n: string; no: string; amt: number }[];
  showModal(node: ReactNode | null): void;
  offers: { id: number; amt: number; st: string }[]; addOfferRecord(o: { id: number; amt: number; st: string }): void; acceptCounter(id: number): void;
  alerts: Set<number>; toggleAlert(id: number): void;
  lists: Record<string, number[]>; toggleInList(id: number, name: string): void; createList(name: string, id: number): void; deleteList(name: string): void;
  plus: boolean; togglePlus(): void;
  second: { id: number; amt: number }[]; acceptSecond(i: number): void;
  cases: any[]; updateCases(f: (c: any[]) => any[]): void;
  removeSaved(i: number): void; markFeedback(i: number): void;
  /** The store the signed-in seller owns (0 = the sample seller, store 1). */
  myStore: number; setMyStore(id: number): void;
  hubTab: string; setHubTab(t: string): void; adminTab: string; setAdminTab(t: string): void; importDomain: string; setImportDomain(d: string): void;
  leads: { d: string; when: string; st: string; src: string }[]; addLead(d: string, src: string): void; markLead(d: string, st: string): void; setLeadStatus(i: number, st: string): void;
  creator: Creator | null; joinCreator(h: string): void; updateCreator(f: (c: Creator) => Creator): void;
  reminders: Set<number>; toggleReminder(i: number): void;
  /** Re-render after sample catalogue data was changed in place (reviews, questions). */
  bump(): void;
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
  const [offers, setOffers] = useState<{ id: number; amt: number; st: string }[]>([]);
  const addOfferRecord = useCallback((o: { id: number; amt: number; st: string }) => setOffers(l => [o, ...l]), []);
  const acceptCounter = useCallback((id: number) => setOffers(l => { const i = l.findIndex(o => o.id === id && o.st.startsWith('Counter')); return i < 0 ? l : l.map((o, k) => (k === i ? { ...o, st: 'Accepted' } : o)); }), []);
  const [alerts, setAlerts] = useState(() => new Set<number>(seedAlerts));
  const [lists, setLists] = useState<Record<string, number[]>>(() => JSON.parse(JSON.stringify(seedLists)));
  const [plus, setPlus] = useState(false);
  const [second, setSecond] = useState<{ id: number; amt: number }[]>(() => [...seedSecond]);
  const [cases, setCases] = useState<any[]>(() => JSON.parse(JSON.stringify(seedCases)));
  const updateCases = useCallback((f: (c: any[]) => any[]) => setCases(f), []);
  const [, setVer] = useState(0); const bump = useCallback(() => setVer(v => v + 1), []);
  const removeSaved = useCallback((i: number) => setSaved(l => l.filter((_, k) => k !== i)), []);
  const markFeedback = useCallback((i: number) => setOrders(l => l.map((o, k) => (k === i ? { ...o, fb: true } : o))), []);
  const [myStore, setMyStore] = useState(0);
  const [hubTab, setHubTab] = useState('over');
  const [adminTab, setAdminTab] = useState('over');
  const [importDomain, setImportDomain] = useState('');
  const [leads, setLeads] = useState<{ d: string; when: string; st: string; src: string }[]>(() => [...seedLeads]);
  const addLead = useCallback((d: string, src: string) => {
    setLeads(l => (l.some(x => x.d === d) ? l : [{ d, when: 'Just now', st: 'New', src }, ...l]));
    // Stored for real when a database is configured; otherwise the request is refused and the lead stays in memory.
    fetch('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ domain: d, source: src }), keepalive: true }).catch(() => {});
  }, []);
  const setLeadStatus = useCallback((i: number, st: string) => setLeads(l => l.map((x, k) => (k === i ? { ...x, st } : x))), []);
  const markLead = useCallback((d: string, st: string) => setLeads(l => l.map(x => (x.d === d ? { ...x, st } : x))), []);
  const [creator, setCreator] = useState<Creator | null>(null);
  const joinCreator = (h: string) => { setCreator({ h, code: h.replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase() + '10', picks: [], clicks: 0, sales: 0, earn: 0, link: 0 }); toast('Welcome to the creator program'); };
  const updateCreator = useCallback((f: (c: Creator) => Creator) => setCreator(c => (c ? f(c) : c)), []);
  const [reminders, setReminders] = useState(() => new Set<number>());
  const toggleReminder = (i: number) => { const on = reminders.has(i); setReminders(r => { const n = new Set(r); on ? n.delete(i) : n.add(i); return n; }); toast(on ? 'Reminder removed' : 'Reminder set for this show'); };
  const clip = useCallback((code: string) => {
    const s = S.find((x: any) => x.coupons.some((c: any) => c.code === code)); if (!s) { toast('That code is not valid'); return false; }
    const c = s.coupons.find((c: any) => c.code === code); setPromo({ code, sid: s.id, pct: c.pct }); toast(`Coupon ${code} applied: ${c.pct}% off at ${s.n}`); return true;
  }, [toast]);
  const toggleAlert = (id: number) => { const on = alerts.has(id); setAlerts(a => { const n = new Set(a); on ? n.delete(id) : n.add(id); return n; }); toast(on ? 'Alert turned off' : 'Alert set. We will tell you if the price drops or it comes back in stock'); };
  const toggleInList = (id: number, name: string) => { const had = (lists[name] || []).includes(id); setLists(l => ({ ...l, [name]: had ? l[name]!.filter(i => i !== id) : [...(l[name] || []), id] })); toast(had ? `Removed from ${name}` : `Added to ${name}`); };
  const createList = (name: string, id: number) => { setLists(l => ({ ...l, [name]: (l[name] || []).includes(id) ? l[name]! : [...(l[name] || []), id] })); toast(`Added to ${name}`); };
  const deleteList = (name: string) => setLists(l => { const n = { ...l }; delete n[name]; return n; });
  const togglePlus = () => { toast(plus ? 'Plus membership cancelled' : 'You joined Northlane Plus. Shipping is now free from every store'); setPlus(!plus); };
  const acceptSecond = (i: number) => { const o = second[i]; if (!o) return; addOffer(o.id, pr(o.id).s, o.amt, 'second-chance offer'); setSecond(l => l.filter((_, k) => k !== i)); toast('Second-chance offer accepted. Added to cart'); };
  /** Simulated order placement, as in the prototype: nothing is charged. */
  const placeOrder = (ck: { ship: string; useCredit?: boolean }) => {
    const t = cartTotals(cart, promo, dest, credit, ck, plus), d = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), fresh: any[] = [];
    const done = t.g.map((g, i) => {
      const no = 'NL-' + (48210 + orders.length * 13 + i), amt = g.sub + g.ship + (ck.ship === 'exp' ? 12 : 0) + g.sub * .08;
      g.items.forEach(c => { fresh.unshift({ no, date: d, id: c.id, qty: c.qty, total: c.price * c.qty, status: 'Paid', fb: false }); c.p.stock = Math.max(0, c.p.stock - c.qty); c.p.sold += c.qty; });
      return { n: g.s.n as string, no, amt };
    });
    setOrders(o => [...fresh, ...o]); setCredit(c => +(c - (t.used || 0) + (t.sub - t.disc) * (plus ? 5 : M.cash) / 100).toFixed(2)); setPromo(null); setCart([]);
    return done;
  };
  useEffect(() => { if (!modal) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') showModal(null); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [modal]);
  const value: Ctx = { watch, follow, cartCount, credit, dest, setDest, cart, promo, orders, addItem, addOffer, removeItem, changeQty, clip, placeOrder, showModal, offers, addOfferRecord, acceptCounter, alerts, toggleAlert, lists, toggleInList, createList, deleteList, plus, togglePlus, second, acceptSecond, cases, updateCases, removeSaved, markFeedback, myStore, setMyStore, hubTab, setHubTab, adminTab, setAdminTab, importDomain, setImportDomain, leads, addLead, markLead, setLeadStatus, creator, joinCreator, updateCreator, reminders, toggleReminder, bump, search, setSearch, saved, saveSearch, toggleWatch, toggleFollow, toast };
  return <C.Provider value={value}>{children}<div id="modal" className="modal" hidden={!modal}>{modal ? <div className="dlg" role="dialog" aria-modal="true">{modal}</div> : null}</div><div className="toast" role="status" hidden={!msg}>{msg}</div></C.Provider>;
}
