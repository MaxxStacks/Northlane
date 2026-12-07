'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { P, DEAL_END, orders, offers, viewed } from '@/lib/catalog';
import { accountHref, itemHref, searchHref } from '@/lib/routes';
import { useStore } from './Store';
import { Countdown } from './Countdown';
import { ChevL, ChevR } from './icons';
import { Img } from './Tile';

const SLIDES = [
  { k: 'deal', t: 'Packs and duffels, up to 21% off', s: 'From Northfold Packs and Halden Carry Co. Both ship within two business days.', cta: 'Shop the deal', href: searchHref({ deal: 1 }), im: ['ub02-black', 'mb03-black'] },
  { k: 'Live auctions', t: 'Pre-owned and serviced watches, bidding from $46', s: 'Inspected and graded by Second Lap Resale, 99.4% positive feedback.', cta: 'See all auctions', href: searchHref({ tab: 'auc' }), im: ['wg09-gr', 'mg05-br'] },
  { k: 'New on Northlane', t: 'Studio gear from Core Studio Supply', s: 'Imported from their Shopify store this week. Six listings, stock synced live.', cta: 'Visit the store', href: '/store/core-studio-supply', im: ['luma-yoga-kit-2', 'luma-yoga-strap-set'] },
];
/** Home banner. Rotates every 8 seconds, pauses on hover. */
export function Banner() {
  const [i, setI] = useState(0), hover = useRef(false);
  useEffect(() => { const t = setInterval(() => { if (!hover.current) setI(x => (x + 1) % SLIDES.length); }, 8000); return () => clearInterval(t); }, []);
  const b = SLIDES[i];
  return (
    <div className="bn" id="bn" onMouseEnter={() => { hover.current = true; }} onMouseLeave={() => { hover.current = false; }}>
      <div className="bn-c"><span className="b subc">{b.k === 'deal' ? <>Deal of the day ends in <Countdown end={DEAL_END} raw /></> : b.k}</span><h1>{b.t}</h1><p className="subc" style={{ fontSize: 15, maxWidth: '40ch' }}>{b.s}</p><Link className="btn" style={{ margin: '6px 0 34px' }} href={b.href}>{b.cta}</Link></div>
      <div className="bn-i">{b.im.map(k => <img src={`/img/${k}.jpg`} alt="" key={k} />)}</div>
      <div className="bn-n"><button className="arr" aria-label="Previous" onClick={() => setI((i + SLIDES.length - 1) % SLIDES.length)}><ChevL /></button>{SLIDES.map((_, n) => <button className={`dotb ${n === i ? 'on' : ''}`} aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} key={n} />)}<button className="arr" aria-label="Next" onClick={() => setI((i + 1) % SLIDES.length)}><ChevR /></button></div>
    </div>
  );
}
export function ActivityPanel() {
  const { watch, cartCount } = useStore();
  const myBids = P.filter((p: any) => p.mine && !p.off).length, rv = viewed.map((id: number) => P.find((p: any) => p.id === id)).filter((p: any) => p && !p.off);
  return (
    <div className="act"><h2>Your activity</h2>
      <Link href={accountHref('bids')}><span>Bids and offers</span><b>{myBids + offers.length}</b></Link><Link href={accountHref('watch')}><span>Watching</span><b>{watch.size}</b></Link><Link href={accountHref('buys')}><span>Purchases</span><b>{orders.length}</b></Link><Link href="/cart"><span>In your cart</span><b>{cartCount}</b></Link>
      <span className="sm mut" style={{ marginTop: 12 }}>Recently viewed</span><div className="rv">{rv.slice(0, 4).map((p: any) => <Link className="ph" href={itemHref(p.id)} aria-label={p.t} key={p.id}><Img k={p.im[0]} /></Link>)}</div>
    </div>
  );
}
