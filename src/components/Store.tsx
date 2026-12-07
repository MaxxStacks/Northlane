'use client';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { watch as seedWatch, follow as seedFollow, st } from '@/lib/catalog';

type Ctx = {
  watch: Set<number>; follow: Set<number>; cartCount: number; credit: number;
  dest: 'US' | 'CA'; setDest(d: 'US' | 'CA'): void; addCart(n?: number): void;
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
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = useCallback((m: string) => { setMsg(m); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 2800); }, []);
  const toggleWatch = useCallback((id: number) => setWatch(prev => { const n = new Set(prev); const had = n.has(id); had ? n.delete(id) : n.add(id); toast(had ? 'Removed from your watchlist' : 'Added to your watchlist'); return n; }), [toast]);
  const toggleFollow = useCallback((id: number) => setFollow(prev => { const n = new Set(prev); const had = n.has(id); had ? n.delete(id) : n.add(id); toast(had ? `${st(id).n} removed from your sellers` : `${st(id).n} saved to your sellers`); return n; }), [toast]);
  const value = useMemo(() => ({ watch, follow, cartCount, credit: 6.4, dest, setDest, addCart, toggleWatch, toggleFollow, toast }), [watch, follow, cartCount, dest, addCart, toggleWatch, toggleFollow, toast]);
  return <C.Provider value={value}>{children}<div className="toast" role="status" hidden={!msg}>{msg}</div></C.Provider>;
}
