import Link from 'next/link';
import { P, usd, num, sp, st } from '@/lib/catalog';
import { itemHref, storeHref } from '@/lib/routes';
import { Img, Logo, sellerLine } from './Tile';
import { Countdown } from './Countdown';
import { SaveSellerButton, ToastButton } from './buttons';

export function StoreTile({ s }: { s: any }) {
  const l = P.filter((p: any) => p.s === s.id && !p.off);
  return (
    <div className="st">
      <Link className="row nw" href={storeHref(s.h)}><Logo s={s} /><span style={{ minWidth: 0 }}><b style={{ fontSize: '15.5px', display: 'block' }}>{s.n}{s.feat ? <> <span className="tag bl" style={{ verticalAlign: '2px' }}>Featured</span></> : null}</b><span className="sm subc">{s.fb ? `${s.pos}% positive feedback (${num(s.fb)})` : 'New seller'}</span></span></Link>
      <Link className="ps" href={storeHref(s.h)}>{l.slice(0, 4).map((p: any) => <span className="ph" key={p.id}><Img k={p.im[0]} /></span>)}</Link>
      <div className="row sp"><span className="sm mut">{l.length} listings, {num(s.sold)} sold</span><SaveSellerButton id={s.id} /></div>
    </div>
  );
}
export function AuctionTable({ list }: { list: any[] }) {
  return (
    <div className="scroll"><table className="dt" style={{ minWidth: 720 }}><tbody>
      <tr><th>Item</th><th>Current bid</th><th>Bids</th><th>Time left</th><th>Watching</th><th></th></tr>
      {list.map(p => (
        <tr key={p.id}>
          <td><Link className="row nw" href={itemHref(p.id)}><span className="ph"><Img k={p.im[0]} /></span><span><span className="b u">{p.t}</span><br /><span className="sm mut">{sellerLine(sp(p))}</span></span></Link></td>
          <td><b style={{ fontSize: 16 }} data-bid={p.id}>{usd(p.bid)}</b>{p.you ? <><br /><span className="sm ok b">You are winning</span></> : p.mine ? <><br /><span className="sm red b">Outbid</span></> : null}</td>
          <td data-bids={p.id}>{p.bids} bids</td><td><Countdown end={p.end} /></td><td>{p.watchers}</td>
          <td className="r"><Link className="btn sml s" href={itemHref(p.id)}>Bid now</Link></td>
        </tr>))}
    </tbody></table></div>
  );
}
export function BundleCard({ b }: { b: any }) {
  const l = b.ids.map((id: number) => P.find((p: any) => p.id === id)), full = l.reduce((a: number, p: any) => a + p.price, 0), now = full * (1 - b.off / 100);
  return (
    <div className="st">
      <div className="row sp"><b style={{ fontSize: 16 }}>{b.n}</b><span className="tag rd">Save {b.off}%</span></div>
      <div className="ps" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>{l.map((p: any) => <Link className="ph" href={itemHref(p.id)} aria-label={p.t} key={p.id}><Img k={p.im[0]} /></Link>)}</div>
      <div className="sm subc">{l.map((p: any, i: number) => <span key={p.id}>{i ? <br /> : null}{p.t} <span className="mut">from {sp(p).n}</span></span>)}</div>
      <div className="row sp"><span className="pr">{usd(now)} <s>{usd(full)}</s></span><ToastButton className="btn sml" message={`${b.n} added to cart`}>Add kit to cart</ToastButton></div>
    </div>
  );
}
export function LiveBar({ show }: { show: any }) {
  const s = st(show.sid);
  return <section className="sec"><Link className="livebar" href="/live"><span className="row nw"><span className="tag rd">Live</span><b>{s.n} is live: {show.title}</b><span className="sm subc">{show.off}% off during the show</span></span><span className="a">Watch and shop</span></Link></section>;
}
