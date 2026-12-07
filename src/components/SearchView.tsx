'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CAT, SUB, S, DN, live, idx, cur, off, pct, num, sp, shipTo, rsum } from '@/lib/catalog';
import { itemHref, searchHref, storeHref } from '@/lib/routes';
import { Q0, searchActions, useStore, type SearchQ } from './Store';
import { Heart } from './icons';
import { Grid, Img, PriceBlock, ShipText } from './Tile';
import { WatchButton } from './buttons';

const SORT: Record<string, (a: any, b: any) => number> = { best: (a, b) => (b.promo ? 1 : 0) - (a.promo ? 1 : 0) || b.sold - a.sold, low: (a, b) => cur(a) + a.ship - cur(b) - b.ship, high: (a, b) => cur(b) - cur(a), ending: (a, b) => (a.end || 9e15) - (b.end || 9e15), newest: (a, b) => b.id - a.id, watch: (a, b) => b.watchers - a.watchers };

/** Turns a /search?… link into the same state change the prototype made for that link. */
function fromParams(sq: URLSearchParams, q: SearchQ): SearchQ | null {
  if (!sq.toString()) return null;
  const c = sq.get('c'), cc: '' | number = c === null || c === '' ? '' : +c;
  if (sq.get('deal') === '1') return searchActions.deals()(q);
  if (sq.get('tab')) return searchActions.tab(sq.get('tab')!, false)(q);
  if (sq.get('q') !== null) return searchActions.query(sq.get('q')!, cc)(q);
  return searchActions.cat(cc, sq.get('sub') || '')(q);
}
export function SearchView() {
  const sq = useSearchParams(), router = useRouter(), { dest, toast, addItem, saveSearch, search, setSearch } = useStore();
  const key = sq.toString(), applied = useRef('');
  const incoming = key && applied.current !== key ? fromParams(sq, search) : null, Q = incoming ?? search;
  // Commit a link's filters to shared state once, then drop the query string so later changes are not overridden.
  useEffect(() => { if (incoming) { applied.current = key; setSearch(() => incoming); router.replace('/search', { scroll: false }); } else if (!key) applied.current = ''; });
  const setQ = (f: (q: SearchQ) => SearchQ) => setSearch(f);
  const set = (p: Partial<SearchQ>) => setQ(q => ({ ...q, ...p }));
  const flt = (skipCat?: boolean, skipTab?: boolean) => {
    let r: any[] = live(); const q = Q.q.trim().toLowerCase();
    if (q) q.split(/\s+/).forEach(w => { r = r.filter(p => idx(p).includes(w)); });
    if (!skipCat) { if (Q.c !== '') r = r.filter(p => p.c === +Q.c); if (Q.sub) r = r.filter(p => p.sub === Q.sub); }
    if (!skipTab) { if (Q.tab === 'auc') r = r.filter(p => p.fmt === 'auc'); if (Q.tab === 'buy') r = r.filter(p => p.fmt === 'buy'); if (Q.tab === 'offer') r = r.filter(p => off(p)); }
    if (Q.min !== '') r = r.filter(p => cur(p) >= +Q.min); if (Q.max !== '') r = r.filter(p => cur(p) <= +Q.max);
    if (Q.cond.size) r = r.filter(p => Q.cond.has(p.cond)); if (Q.shipok) r = r.filter(p => shipTo(p, dest) != null); if (Q.free) r = r.filter(p => shipTo(p, dest) === 0); if (Q.deal) r = r.filter(p => p.was); if (Q.stores.size) r = r.filter(p => Q.stores.has(p.s));
    return r.sort(SORT[Q.sort]);
  };
  const b = flt(true), r = flt(), all = flt(false, true);
  const n = (k: string) => all.filter(p => (k === 'auc' ? p.fmt === 'auc' : k === 'buy' ? p.fmt === 'buy' : k === 'offer' ? off(p) : true)).length;
  const where = Q.sub ? `${CAT[Q.c as number]}, ${Q.sub}` : Q.c !== '' ? CAT[Q.c] : '';
  const toggle = <T,>(s: Set<T>, v: T) => { const x = new Set(s); x.has(v) ? x.delete(v) : x.add(v); return x; };
  const cat = (c: '' | number, sub = '') => setQ(searchActions.cat(c, sub));

  const row = (p: any) => { const s = sp(p), rt = rsum(p); return (
    <article className="lr" key={p.id}><div style={{ position: 'relative' }}><Link className="ph" href={itemHref(p.id)}><Img k={p.im[0]} alt={p.t} />{p.was ? <span className="flag">{pct(p)}% off</span> : null}</Link><WatchButton id={p.id} /></div>
      <div>{p.promo && Q.sort === 'best' ? <div className="sm mut" style={{ marginBottom: 4 }}>Sponsored</div> : null}<h3><Link href={itemHref(p.id)}>{p.t}</Link></h3><div className="subc" style={{ marginTop: 4 }}>{p.cond}, {CAT[p.c]}, {p.sub}</div><div style={{ marginTop: 4 }}>{rt.t ? <div className="sm"><span className="stars">★</span> {rt.avg.toFixed(1)} <span className="mut">({num(rt.t)})</span></div> : null}</div>
        <div className="sm" style={{ marginTop: 12 }}><Link className="b u" href={storeHref(s.h)}>{s.n}</Link> {s.fb ? `(${num(s.fb)}) ${s.pos}% positive` : 'New seller'}<br /><span className="mut">Ships from {s.loc} within {s.ship}</span></div>
        <div className="sm mut" style={{ marginTop: 6 }}>Ships to {['US', 'CA'].filter(d => s.shipTo[d]).map(d => DN[d]).join(' and ')}</div><div className="sm mut" style={{ marginTop: 2 }}>{p.watchers} watching, {p.sold} sold</div>
        {p.im.length > 1 ? <div className="vs">{p.im.slice(0, 4).map((k: string) => <span className="ph" key={k}><Img k={k} /></span>)}</div> : null}</div>
      <div className="col" style={{ gap: 6 }}><PriceBlock p={p} /><div className="sm subc"><ShipText p={p} dest={dest} /></div><div className="sm subc">30-day returns</div>
        {p.fmt === 'auc' ? <Link className="btn sml s" style={{ marginTop: 8, alignSelf: 'flex-start' }} href={itemHref(p.id)}>Bid now</Link> : <button className="btn sml s" style={{ marginTop: 8, alignSelf: 'flex-start' }} onClick={() => { if (shipTo(p, dest) == null) { toast(`${s.n} does not ship to ${DN[dest]}`); return; } addItem(p.id, 1); toast('Added to cart'); }}>Add to cart</button>}</div></article>); };

  return (
    <div className="w"><div className="crumb"><Link href="/">Home</Link> / {Q.c !== '' ? <><a href={searchHref({ c: Q.c })} onClick={e => { e.preventDefault(); cat(Q.c); }}>{CAT[Q.c]}</a>{Q.sub ? ` / ${Q.sub}` : ''}</> : 'All categories'}</div>
      <div className="sr"><aside aria-label="Filters">
        <div className="fg"><h3>Category</h3><button className={`tr ${Q.c === '' ? 'on' : ''}`} onClick={() => cat('')}>All categories<span>{b.length}</span></button>
          {CAT.map((c: string, i: number) => <span key={c} style={{ display: 'contents' }}><button className={`tr ${Q.c !== '' && +Q.c === i && !Q.sub ? 'on' : ''}`} onClick={() => cat(i)}>{c}<span>{b.filter(p => p.c === i).length}</span></button>{Q.c !== '' && +Q.c === i ? SUB[i].map((su: string) => <button className={`tr c2 ${Q.sub === su ? 'on' : ''}`} onClick={() => cat(i, su)} key={su}>{su}<span>{b.filter(p => p.c === i && p.sub === su).length}</span></button>) : null}</span>)}</div>
        <div className="fg"><h3>Price</h3><div className="prr"><input id="f-min" type="number" min="0" placeholder="$ Min" value={Q.min} onChange={e => set({ min: e.target.value })} aria-label="Minimum price" /><span className="mut">to</span><input id="f-max" type="number" min="0" placeholder="$ Max" value={Q.max} onChange={e => set({ max: e.target.value })} aria-label="Maximum price" /></div></div>
        <div className="fg"><h3>Condition</h3>{['New', 'Refurbished', 'Used'].map(c => <label key={c}><input type="checkbox" checked={Q.cond.has(c)} onChange={() => set({ cond: toggle(Q.cond, c) })} />{c}<span>{b.filter(p => p.cond === c).length}</span></label>)}</div>
        <div className="fg"><h3>Show only</h3><label><input type="checkbox" checked={Q.shipok} onChange={() => set({ shipok: !Q.shipok })} />Ships to {DN[dest]}<span>{b.filter(p => shipTo(p, dest) != null).length}</span></label><label><input type="checkbox" checked={Q.free} onChange={() => set({ free: !Q.free })} />Shipping included<span>{b.filter(p => shipTo(p, dest) === 0).length}</span></label><label><input type="checkbox" checked={Q.deal} onChange={() => set({ deal: !Q.deal })} />Daily deals<span>{b.filter(p => p.was).length}</span></label></div>
        <div className="fg"><h3>Seller</h3>{S.map((s: any) => <label key={s.id}><input type="checkbox" checked={Q.stores.has(s.id)} onChange={() => set({ stores: toggle(Q.stores, s.id) })} />{s.n}<span>{b.filter(p => p.s === s.id).length}</span></label>)}</div>
        <div style={{ paddingTop: 16 }}><button className="a" onClick={() => setQ(q => ({ ...Q0(), sort: q.sort, view: q.view }))}>Clear all filters</button></div></aside>
        <section id="res"><div className="row sp" style={{ marginBottom: 6 }}><h1 style={{ fontSize: 22, fontWeight: 700 }}>{num(r.length)} {r.length === 1 ? 'result' : 'results'}{Q.q ? ` for “${Q.q}”` : ''}{where ? ` in ${where}` : ''}{Q.deal ? ', daily deals' : ''}</h1>
          <button className="btn sml q" onClick={() => { saveSearch(Q.q, Q.c); toast('Search saved. Find it in My Northlane'); }}><Heart /> Save this search</button></div>
          <div className="row sp" style={{ gap: 16 }}><div className="tabs" style={{ border: 0 }}>{[['all', 'All listings'], ['auc', 'Auction'], ['buy', 'Buy it now'], ['offer', 'Accepts offers']].map(t => <button className={Q.tab === t[0] ? 'on' : ''} onClick={() => set({ tab: t[0]!, sort: t[0] === 'auc' && Q.sort === 'best' ? 'ending' : Q.sort })} key={t[0]}>{t[1]} <span className="mut" style={{ fontWeight: 400 }}>{n(t[0]!)}</span></button>)}</div>
            <div className="row"><select id="f-sort" value={Q.sort} onChange={e => set({ sort: e.target.value })} aria-label="Sort">{[['best', 'Best match'], ['ending', 'Time: ending soonest'], ['newest', 'Time: newly listed'], ['low', 'Price + shipping: lowest first'], ['high', 'Price: highest first'], ['watch', 'Most watched']].map(o => <option value={o[0]} key={o[0]}>{o[1]}</option>)}</select>
              <span className="seg"><button className={Q.view === 'list' ? 'on' : ''} onClick={() => set({ view: 'list' })}>List</button><button className={Q.view === 'grid' ? 'on' : ''} onClick={() => set({ view: 'grid' })}>Gallery</button></span></div></div>
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: Q.view === 'grid' ? 22 : undefined }}>{!r.length ? <div className="empty" style={{ marginTop: 22 }}>No listings match. Remove a filter or try a different search.</div> : Q.view === 'grid' ? <Grid list={r} /> : r.map(row)}</div></section></div></div>
  );
}
