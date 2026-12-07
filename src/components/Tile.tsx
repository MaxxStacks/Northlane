import Link from 'next/link';
import type { ReactNode } from 'react';
import { usd, num, sp, pct, off, rsum, shipTo, sc, DN, ini } from '@/lib/catalog';
import { itemHref, storeHref } from '@/lib/routes';
import { Countdown } from './Countdown';
import { WatchButton } from './buttons';

export const Img = ({ k, alt = '' }: { k: string; alt?: string }) => <img src={`/img/${k}.jpg`} alt={alt} loading="lazy" />;
export const Logo = ({ s, c = '' }: { s: any; c?: string }) => <span className={`lgo ${c}`}>{ini(s.n)}</span>;
export const sellerLine = (s: any) => (s.fb ? `${s.n} (${num(s.fb)}) ${s.pos}%` : `${s.n}, new seller`);

export function Rating({ p }: { p: any }) {
  const r = rsum(p);
  return r.t ? <div className="sm"><span className="stars">★</span> {r.avg.toFixed(1)} <span className="mut">({num(r.t)})</span></div> : null;
}
export function ShipText({ p, dest = 'US' }: { p: any; dest?: 'US' | 'CA' }) {
  const x = shipTo(p, dest);
  if (x == null) return <span className="red">Does not ship to {DN[dest]}</span>;
  return <>{x ? `Approx. ${usd(x)} shipping${sc(sp(p)) === dest ? '' : ' to ' + DN[dest]}` : 'Shipping included'}</>;
}
export function PriceBlock({ p }: { p: any }) {
  if (p.fmt === 'auc') return <><div className="pr" data-bid={p.id}>{usd(p.bid)}</div><div className="sm subc"><span data-bids={p.id}>{p.bids} bids</span>, <Countdown end={p.end} /></div></>;
  return <><div className="pr">{usd(p.price)}{p.was ? <> <s>{usd(p.was)}</s></> : null}</div>{off(p) ? <div className="sm subc">or Best Offer</div> : null}</>;
}
/** The borderless photo tile used in every grid and rail. Markup mirrors the prototype's `tile()` one to one. */
export function Tile({ p, extra }: { p: any; extra?: ReactNode }) {
  const s = sp(p);
  return (
    <article className="t">
      <Link className="ph" href={itemHref(p.id)}><Img k={p.im[0]} alt={p.t} />{p.was ? <span className="flag">{pct(p)}% off</span> : null}</Link>
      <WatchButton id={p.id} />
      <Link className="t-t" href={itemHref(p.id)}>{p.t}</Link>
      <div><Rating p={p} /><PriceBlock p={p} /><div className="sm subc"><ShipText p={p} /></div><Link className="sm mut u" href={storeHref(s.h)}>{sellerLine(s)}</Link>{extra}</div>
    </article>
  );
}
export const Grid = ({ list }: { list: any[] }) => list.length ? <div className="g">{list.map(p => <Tile key={p.id} p={p} />)}</div> : <div className="empty">No listings match. Remove a filter or try a different search.</div>;
export const Rail = ({ id, list, extra }: { id: string; list: any[]; extra?: (p: any) => ReactNode }) => <div className="rail" id={id}>{list.map(p => <Tile key={p.id} p={p} extra={extra ? extra(p) : undefined} />)}</div>;
export const SectionHead = ({ title, right }: { title: ReactNode; right?: ReactNode }) => <div className="s-h"><h2>{title}</h2><div className="row">{right}</div></div>;
