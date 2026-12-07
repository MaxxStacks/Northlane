'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { CAT, SUB, S, P, live, usd, sp, cur, idx } from '@/lib/catalog';
import { accountHref, itemHref, searchHref, storeHref } from '@/lib/routes';
import { searchActions, useStore } from './Store';
import { Img, Logo } from './Tile';
import { ChevR } from './icons';

/** Live activity line in the utility bar. Client-only: it is time-based. */
function Ticker() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => { setN(0); const t = setInterval(() => setN(x => (x ?? 0) + 1), 5000); return () => clearInterval(t); }, []);
  if (n == null) return <span className="tick" id="tick" aria-live="off" />;
  const l = live(), p = l[(n * 11 + 3) % l.length], s = sp(p), k = n % 3, tk = n + 1;
  return <span className="tick" id="tick" aria-live="off"><span className="live" />{k === 0 ? `Sold ${4 + (tk % 40)}s ago: ${p.t}, ${usd(cur(p))}, ${s.n}` : k === 1 ? `${s.n} synced ${P.filter((x: any) => x.s === s.id).length} listings from Shopify` : `${2 + (tk % 9)} people are watching ${p.t}`}</span>;
}

function HeaderInner() {
  const { watch, cartCount, credit, dest, setDest, search, setSearch } = useStore();
  const router = useRouter(), path = usePathname(), sq = useSearchParams();
  const [mega, setMega] = useState(false), [drawer, setDrawer] = useState(false), [q, setQ] = useState(''), [qc, setQc] = useState(''), [taOpen, setTaOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  useEffect(() => { setMega(false); setDrawer(false); setTaOpen(false); }, [path, sq]);
  useEffect(() => {
    const onDown = (e: MouseEvent) => { const t = e.target as HTMLElement; if (!t.closest('.sbox')) setTaOpen(false); if (!t.closest('#mega,#megab')) setMega(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMega(false); setDrawer(false); setTaOpen(false); }
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement as HTMLElement)?.tagName || '')) { e.preventDefault(); document.getElementById('q')?.focus(); }
    };
    document.addEventListener('click', onDown); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onDown); document.removeEventListener('keydown', onKey); };
  }, []);
  const L = useMemo(() => live(), []);
  const onSearch = path === '/search', c = search.c === '' ? null : String(search.c), isDeal = search.deal, isAuc = search.tab === 'auc';
  // nav links keep their crawlable href; a click applies the prototype's state change instead
  const go = (f: Parameters<typeof setSearch>[0]) => (e: React.MouseEvent) => { e.preventDefault(); setSearch(f); setMega(false); setDrawer(false); router.push('/search'); };
  useEffect(() => { setQ(search.q); }, [search.q]);
  const submit = (e?: React.FormEvent) => { e?.preventDefault(); setTaOpen(false); (document.activeElement as HTMLElement)?.blur?.(); setSearch(searchActions.query(q, qc === '' ? '' : +qc)); router.push('/search'); };
  const term = q.trim().toLowerCase();
  const hits = term.length < 2 ? [] : L.filter((p: any) => term.split(/\s+/).every(w => idx(p).includes(w))).slice(0, 5);
  const stores = term.length < 2 ? [] : S.filter((s: any) => s.n.toLowerCase().includes(term)).slice(0, 2);
  return (
    <>
      <div className="top"><div className="w">
        <span>Hi, Sample Buyer</span><Link href={searchHref({ deal: 1 })} onClick={go(searchActions.deals())} className="hid">Daily deals</Link><Link href="/stores" className="hid">Stores</Link><Link href="/help" className="hid">Help</Link>
        <Ticker />
        <label className="row nw" style={{ gap: 4 }} htmlFor="dest">Ship to<select id="dest" aria-label="Ship to country" value={dest} onChange={e => setDest(e.target.value as 'US' | 'CA')}><option value="US">United States</option><option value="CA">Canada</option></select></label>
        <Link href={accountHref('plus')} className="hid">Credit <b id="c-cr">{usd(credit)}</b></Link><Link href={accountHref('watch')}>Watchlist<span className="cnt" id="c-w">{watch.size}</span></Link><Link href={accountHref('sum')}>My Northlane</Link><Link href="/cart">Cart<span className="cnt" id="c-c">{cartCount}</span></Link>
      </div></div>
      <div className="hdr">
        <div className="mast"><div className="w">
          <button className="hbg" id="hbg" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}><svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true"><path d="M1 1h20M1 8h20M1 15h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
          <Link className="logo" href="/" aria-label="Northlane home">north<b>lane</b></Link>
          <button className="catbtn" aria-expanded={mega} id="megab" onClick={() => setMega(m => !m)}>Shop by<br />category <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg></button>
          <form className="sbox" role="search" autoComplete="off" onSubmit={submit} ref={box}>
            <div className="sfield"><input id="q" type="search" placeholder="Search for anything from any store" aria-label="Search" value={q} onChange={e => { setQ(e.target.value); setTaOpen(true); }} />
              <select id="qc" aria-label="Category" value={qc} onChange={e => setQc(e.target.value)}><option value="">All categories</option>{CAT.map((x: string, i: number) => <option value={i} key={x}>{x}</option>)}</select></div>
            <button className="sgo" type="submit">Search</button>
            <div className="ta" id="ta" hidden={!taOpen || term.length < 2}>
              {!hits.length && !stores.length ? <a href={searchHref({ q: q.trim() })} onClick={e => { e.preventDefault(); submit(); }}>Search all listings for “{q}”</a> : <>
                {hits.length ? <h3>Listings</h3> : null}
                {hits.map((p: any) => <Link href={itemHref(p.id)} key={p.id}><span className="ph"><Img k={p.im[0]} /></span><span style={{ flex: 1, minWidth: 0 }}>{p.t}<br /><span className="sm mut">{sp(p).n}</span></span><b>{usd(cur(p))}</b></Link>)}
                {stores.length ? <h3>Stores</h3> : null}
                {stores.map((s: any) => <Link href={storeHref(s.h)} key={s.id}><Logo s={s} c="sm2" /><span style={{ flex: 1 }}>{s.n}</span><span className="sm mut">{s.pos}% positive</span></Link>)}
                <a href={searchHref({ q: q.trim() })} onClick={e => { e.preventDefault(); submit(); }} style={{ color: 'var(--blue)', fontWeight: 600 }}>See all results for “{q}”</a></>}
            </div>
          </form>
        </div></div>
        <nav className="nav" aria-label="Categories"><div className="w" id="nav">
          {CAT.map((x: string, i: number) => <Link href={searchHref({ c: i })} onClick={go(searchActions.cat(i))} className={onSearch && c !== null && +c === i ? 'on' : ''} key={x}>{x}</Link>)}
          <Link href={searchHref({ deal: 1 })} onClick={go(searchActions.deals())} className={onSearch && isDeal ? 'on' : ''}>Daily deals</Link><Link href={searchHref({ tab: 'auc' })} onClick={go(searchActions.tab('auc', onSearch))} className={onSearch && isAuc ? 'on' : ''}>Auctions</Link>
          <Link href="/live" className={path === '/live' ? 'on' : ''}>Live</Link><Link href="/stores" className={path === '/stores' ? 'on' : ''}>Stores</Link><Link href="/seller" className={path.startsWith('/seller') ? 'on' : ''}>Seller hub</Link><Link href="/admin" className={path.startsWith('/admin') ? 'on' : ''}>Admin</Link>
        </div></nav>
        <div className="mega" id="mega" hidden={!mega}><div className="w">
          {CAT.map((x: string, i: number) => <div key={x}><h3><Link href={searchHref({ c: i })} onClick={go(searchActions.cat(i))} style={{ color: 'var(--ink)' }}>{x}</Link></h3>{SUB[i].map((su: string) => <Link href={searchHref({ c: i, sub: su })} onClick={go(searchActions.cat(i, su))} key={su}>{su} <span className="mut sm">{L.filter((p: any) => p.c === i && p.sub === su).length}</span></Link>)}</div>)}
          <div><h3>Top stores</h3>{[...S].sort((a: any, b: any) => b.fb - a.fb).slice(0, 5).map((s: any) => <Link href={storeHref(s.h)} key={s.id}>{s.n}</Link>)}<Link className="a" href="/stores" style={{ color: 'var(--blue)', marginTop: 4 }}>All stores</Link></div>
        </div></div>
      </div>
      <div id="drw" className="drw" hidden={!drawer} onClick={e => { if (e.target === e.currentTarget) setDrawer(false); }}><aside className="drw-p" id="drw-p" aria-label="Menu">
        <div className="drw-t"><span><b style={{ fontSize: 16 }}>Hi, Sample Buyer</b><br /><Link className="a sm" href={accountHref('sum')} style={{ display: 'inline', padding: 0 }}>My Northlane</Link></span><button className="arr" aria-label="Close menu" onClick={() => setDrawer(false)}>✕</button></div>
        <h3>Shop by category</h3>
        {CAT.map((x: string, i: number) => <details key={x}><summary>{x}<ChevR /></summary><Link href={searchHref({ c: i })} onClick={go(searchActions.cat(i))}>All {x.toLowerCase()} <span className="mut sm">{L.filter((p: any) => p.c === i).length}</span></Link>{SUB[i].map((su: string) => <Link href={searchHref({ c: i, sub: su })} onClick={go(searchActions.cat(i, su))} key={su}>{su} <span className="mut sm">{L.filter((p: any) => p.c === i && p.sub === su).length}</span></Link>)}</details>)}
        <h3>Ways to shop</h3><Link href={searchHref({ deal: 1 })} onClick={go(searchActions.deals())}>Daily deals</Link><Link href={searchHref({ tab: 'auc' })} onClick={go(searchActions.tab('auc', onSearch))}>Auctions</Link><Link href="/live">Live shopping</Link><Link href="/bundles">Bundles</Link><Link href="/stores">Stores</Link>
        <h3>My Northlane</h3><Link href={accountHref('bids')}>Bids and offers</Link><Link href={accountHref('watch')}>Watchlist <span className="mut sm">{watch.size}</span></Link><Link href={accountHref('buys')}>Purchases</Link><Link href={accountHref('searches')}>Saved searches</Link><Link href={accountHref('msgs')}>Messages</Link><Link href="/cart">Cart <span className="mut sm">{cartCount}</span></Link>
        <h3>Sell and earn</h3><Link href="/sell">Import your Shopify store</Link><Link href="/seller">Seller hub</Link><Link href="/creators">Creator program</Link><h3>Help</h3><Link href="/help">Help and support</Link><Link href="/help/case">Open a case</Link><h3>Operator</h3><Link href="/admin">Marketplace admin</Link>
      </aside></div>
    </>
  );
}
export function Header() { return <Suspense fallback={null}><HeaderInner /></Suspense>; }
