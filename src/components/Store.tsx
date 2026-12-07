'use client';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { watch as seedWatch, follow as seedFollow, saved as seedSaved, st } from '@/lib/catalog';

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
  dest: 'US' | 'CA'; setDest(d: 'US' | 'CA'): void; addCart(n?: number): void;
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
  const [cartCount, setCart] = useState(0);
  const [dest, setDest] = useState<'US' | 'CA'>('US');
  const addCart = useCallback((n = 1) => setCart(c => c + n), []);
  const [saved, setSaved] = useState<{ q: string; c: '' | number }[]>(() => [...seedSaved]);
  const saveSearch = useCallback((q: string, c: '' | number) => setSaved(l => (l.some(x => x.q === q && x.c === c) ? l : [...l, { q, c }])), []);
  const [search, setSearchState] = useState<SearchQ>(Q0);
  const setSearch = useCallback((f: (q: SearchQ) => SearchQ) => setSearchState(f), []);
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = useCallback((m: string) => { setMsg(m); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 2800); }, []);
  const toggleWatch = useCallback((id: number) => setWatch(prev => { const n = new Set(prev); const had = n.has(id); had ? n.delete(id) : n.add(id); toast(had ? 'Removed from your watchlist' : 'Added to your watchlist'); return n; }), [toast]);
  const toggleFollow = useCallback((id: number) => setFollow(prev => { const n = new Set(prev); const had = n.has(id); had ? n.delete(id) : n.add(id); toast(had ? `${st(id).n} removed from your sellers` : `${st(id).n} saved to your sellers`); return n; }), [toast]);
  const value = useMemo(() => ({ watch, follow, cartCount, credit: 6.4, dest, setDest, addCart, search, setSearch, saved, saveSearch, toggleWatch, toggleFollow, toast }), [watch, follow, cartCount, dest, addCart, search, setSearch, saved, saveSearch, toggleWatch, toggleFollow, toast]);
  return <C.Provider value={value}>{children}<div className="toast" role="status" hidden={!msg}>{msg}</div></C.Provider>;
}
