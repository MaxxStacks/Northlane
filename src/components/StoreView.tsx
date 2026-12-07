'use client';
import Link from 'next/link';
import { Fragment, useState } from 'react';
import { S, P, SHOWS, usd, num, pr, cur } from '@/lib/catalog';
import { itemHref } from '@/lib/routes';
import { useStore } from './Store';
import { useChat } from './Chat';
import { Heart } from './icons';
import { Grid, Img, Logo } from './Tile';
import { Dsr, FeedbackRows, LevelTag } from './ItemView';

export function StoreView({ handle }: { handle: string }) {
  const s = S.find((x: any) => x.h === handle);
  const { follow, toggleFollow, clip, promo } = useStore(), { openChat } = useChat();
  const [tab, setTab] = useState('shop'), [q, setQ] = useState(''), [sub, setSub] = useState(''), [sort, setSort] = useState('best');
  if (!s) return <div className="w sec"><div className="empty">Store not found. <Link className="a" href="/stores">See all stores</Link></div></div>;
  if (s.status === 'Suspended') return <div className="w sec"><div className="empty">{s.n} is not currently selling on Northlane. <Link className="a" href="/stores">See all stores</Link></div></div>;
  const all = P.filter((p: any) => p.s === s.id && !p.off), subs: string[] = [...new Set<string>(all.map((p: any) => p.sub))];
  const list = all.filter((p: any) => (!sub || p.sub === sub) && (!q || p.t.toLowerCase().includes(q.toLowerCase())) && (tab !== 'sale' || p.was)).sort(sort === 'low' ? (a: any, b: any) => cur(a) - cur(b) : sort === 'high' ? (a: any, b: any) => cur(b) - cur(a) : (a: any, b: any) => b.sold - a.sold);
  const neg = Math.round(s.fb * (100 - s.pos) / 100), neu = Math.round(s.fb * .004), per = [.09, .5, 1];
  const show = SHOWS.find((x: any) => x.on && x.sid === s.id), saved = follow.has(s.id), hero = s.hero ? pr(s.hero) : null;
  const tk = s.tick.on && s.tick.msgs.length ? [...Array(Math.max(2, 2 * Math.ceil(6 / s.tick.msgs.length)))] : null;
  const offers = s.coupons.length + (s.vol ? 1 : 0) + s.promos.length + (show ? 1 : 0);

  const shop = <div className="sgrid"><aside><input id="st-q" type="search" placeholder="Search this store" value={q} onChange={e => setQ(e.target.value)} aria-label="Search this store" style={{ width: '100%', marginBottom: 14 }} />
    <div className="fg" style={{ border: 0, padding: 0 }}><h3>Store categories</h3><button className={`tr ${!sub ? 'on' : ''}`} onClick={() => setSub('')}>All listings<span>{all.length}</span></button>{subs.map(c => <button className={`tr ${sub === c ? 'on' : ''}`} onClick={() => setSub(c)} key={c}>{c}<span>{all.filter((p: any) => p.sub === c).length}</span></button>)}</div></aside>
    <div><div className="row sp" style={{ marginBottom: 18 }}><b>{list.length} {list.length === 1 ? 'listing' : 'listings'}{tab === 'sale' ? ' on sale' : ''}</b><select id="st-sort" value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort"><option value="best">Best selling</option><option value="low">Price: lowest first</option><option value="high">Price: highest first</option></select></div><div id="st-g"><Grid list={list} /></div></div></div>;
  const body: Record<string, React.ReactNode> = {
    shop, sale: shop,
    about: <div className="two" style={{ padding: '26px 0' }}><div className="col"><p style={{ fontSize: 17, lineHeight: 1.55, maxWidth: '60ch' }}>{s.tag}</p><p className="subc" style={{ maxWidth: '62ch' }}>{s.n} sells on Northlane through its own Shopify catalogue. Listings, prices and stock on this page are synced from the store, and every order is packed and shipped by the seller.</p></div>
      <div className="box"><dl className="spec" style={{ gridTemplateColumns: '1fr' }}><div><dt>Location</dt><dd>{s.loc}</dd></div><div><dt>Selling since</dt><dd>{s.since}</dd></div><div><dt>Dispatch time</dt><dd>{s.ship}</dd></div><div><dt>Returns</dt><dd>30 days, prepaid label</dd></div><div><dt>Offers</dt><dd>Accepted on most fixed-price listings</dd></div><div style={{ border: 0 }}><dt>Catalogue</dt><dd><span className="live" />In sync with Shopify</dd></div></dl></div></div>,
    fb: s.fb ? <><div className="two" style={{ padding: '26px 0', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}><div className="box"><b>Feedback ratings</b><table className="dt ftbl" style={{ marginTop: 6 }}><tbody><tr><th></th><th>1 month</th><th>6 months</th><th>12 months</th></tr>
      <tr><td><span className="plus">+</span>Positive</td>{per.map(x => <td key={x}>{num(Math.round((s.fb - neg - neu) * x))}</td>)}</tr><tr><td>Neutral</td>{per.map(x => <td key={x}>{Math.round(neu * x)}</td>)}</tr><tr><td>Negative</td>{per.map(x => <td key={x}>{Math.round(neg * x)}</td>)}</tr></tbody></table></div>
      <div className="box col"><b>Detailed seller ratings</b><Dsr s={s} /><span className="sm mut">Average over the last 12 months</span></div></div><div style={{ maxWidth: 860, paddingBottom: 20 }}><h2 style={{ fontSize: 18, marginBottom: 4 }}>All feedback</h2><FeedbackRows s={s} n={8} /></div></> : <div className="empty" style={{ margin: '26px 0' }}>No feedback yet. This seller just went live.</div>,
  };
  return (
    <>
      {s.ann ? <div className="ann">{s.ann}</div> : null}
      {show ? <Link className="ann" style={{ display: 'block', background: 'var(--red)' }} href="/live">Live now: {show.title}. {show.off}% off during the show. Watch and buy</Link> : null}
      {tk ? <div className="tkr" aria-label="Store announcements"><div className="tkr-t">{tk.map((_, i) => <Fragment key={i}>{s.tick.msgs.map((m: string) => <span key={m}>{m}</span>)}</Fragment>)}</div></div> : null}
      <div className="sbn"><div className="w">{all.slice(0, 6).map((p: any) => <Img k={p.im[0]} key={p.id} />)}</div></div>
      <div className="w"><div className="shd"><Logo s={s} c="xl" /><div style={{ flex: 1, minWidth: 240 }}><div className="row"><h1>{s.n}</h1><span className="tag gr">Verified Shopify store</span><LevelTag s={s} /></div>
        <div className="subc" style={{ marginTop: 2 }}>{s.fb ? <><b style={{ color: 'var(--ink)' }}>{s.pos}%</b> positive feedback, </> : null}<b style={{ color: 'var(--ink)' }}>{num(s.sold)}</b> items sold, <b style={{ color: 'var(--ink)' }}>{num(s.fol + (saved ? 1 : 0))}</b> followers</div></div>
        <div className="row"><button className={`btn ${saved ? 'q' : ''}`} onClick={() => toggleFollow(s.id)}><Heart /> {saved ? 'Saved' : 'Save seller'}</button><button className="btn q" onClick={() => openChat(s.id)}>Contact seller</button></div></div>
        {tab === 'shop' && hero && !hero.off ? <Link className="shero" href={itemHref(hero.id)}><span className="ph"><Img k={hero.im[0]} /></span><span><span className="sm mut">Featured by {s.n}</span><br /><b style={{ fontSize: 22, letterSpacing: '-.02em' }}>{hero.t}</b><br /><span className="pr">{usd(cur(hero))}{hero.was ? <> <s>{usd(hero.was)}</s></> : null}</span><br /><span className="btn sml" style={{ marginTop: 10 }}>View listing</span></span></Link> : null}
        {tab === 'shop' && offers ? <div className="ofrs">
          {s.coupons.map((cp: any) => <div className="ofr" key={cp.code}><span className="tag gr">Coupon</span><b>{cp.pct}% off with code {cp.code}</b><span className="sm subc">Applies to everything from {s.n}.</span><button className="btn sml s" onClick={() => clip(cp.code)}>{promo && promo.code === cp.code ? 'Applied to your cart' : 'Apply to cart'}</button></div>)}
          {s.vol ? <div className="ofr"><span className="tag bl">Volume pricing</span><b>Buy 2, save 5%. Buy 3 or more, save 10%.</b><span className="sm subc">On the same item, applied automatically in your cart.</span></div> : null}
          {s.promos.map((x: any) => <div className="ofr" key={x.t}><span className="tag rd">Promotion</span><b>{x.t}</b><span className="sm subc">{x.d}</span></div>)}
          {show ? <div className="ofr"><span className="tag rd">Live now</span><b>{show.off}% off during the show</b><span className="sm subc">{show.title}</span><Link className="btn sml s" href="/live">Watch and buy</Link></div> : null}
        </div> : null}
        <div className="tabs" style={{ marginTop: 18 }}>{[['shop', 'Shop'], ['sale', 'Sale'], ['about', 'About'], ['fb', 'Feedback']].map(t => <button className={tab === t[0] ? 'on' : ''} onClick={() => setTab(t[0]!)} key={t[0]}>{t[1]}</button>)}</div>{body[tab]}</div>
    </>
  );
}
