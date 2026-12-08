'use client';
import Link from 'next/link';
import { CAT, S, BUNDLES, SHOWS, DEAL_END, live, st, viewed, pr } from '@/lib/catalog';
import { searchHref } from '@/lib/routes';
import { Rail, SectionHead } from './Tile';
import { AuctionTable, BundleCard, LiveBar, StoreTile } from './blocks';
import { ActivityPanel, Banner } from './home';
import { Countdown } from './Countdown';
import { RailArrows } from './buttons';

import { useStore } from './Store';

/** Home page. A client view so it reflects in-memory changes (suspended stores, featured placement, new prices). */
export function HomeView() {
  useStore(); // re-render when sample data changes
  const L = live(), auc = L.filter((p: any) => p.fmt === 'auc').sort((a: any, b: any) => a.end - b.end), deals = L.filter((p: any) => p.was);
  const cats = [...new Set(viewed.map(pr).filter(Boolean).map((p: any) => p.c))], rec = L.filter((p: any) => cats.includes(p.c) && !viewed.includes(p.id)).sort((a: any, b: any) => b.sold - a.sold).slice(0, 12);
  const show = SHOWS.find((x: any) => x.on && st(x.sid).status === 'Active');
  const featured = S.filter((s: any) => s.status === 'Active').sort((a: any, b: any) => (b.feat ? 1 : 0) - (a.feat ? 1 : 0) || b.pos - a.pos).slice(0, 4);
  return (
    <div className="w">
      <div className="ht">
        <div className="crail"><h3>Categories</h3>{CAT.map((c: string, i: number) => <Link href={searchHref({ c: i })} key={c}><span>{c}</span><span className="mut sm">{L.filter((p: any) => p.c === i).length}</span></Link>)}
          <h3 style={{ marginTop: 6 }}>More ways to shop</h3><Link href={searchHref({ deal: 1 })}><span>Daily deals</span><span className="mut sm">{deals.length}</span></Link><Link href={searchHref({ tab: 'auc' })}><span>Auctions</span><span className="mut sm">{auc.length}</span></Link><Link href="/stores"><span>All stores</span><span className="mut sm">{S.length}</span></Link></div>
        <Banner />
        <ActivityPanel />
      </div>
      <section className="sec"><SectionHead title={<>Daily deals <span className="sm subc" style={{ fontWeight: 500, marginLeft: 10 }}>End in <Countdown end={DEAL_END} raw className="red b" /></span></>} right={<><Link className="a" href={searchHref({ deal: 1 })}>See all</Link><RailArrows id="r-deals" /></>} />
        <Rail id="r-deals" list={deals} extra={(p: any) => { const c = 30 + ((p.id * 17) % 62); return <div className="row nw sm mut" style={{ marginTop: 6 }}><span className="bar"><i style={{ width: `${c}%` }} /></span>{c}% claimed</div>; }} /></section>
      <section className="sec"><SectionHead title="Live auctions" right={<Link className="a" href={searchHref({ tab: 'auc' })}>See all</Link>} /><AuctionTable list={auc.slice(0, 5)} /></section>
      {rec.length ? <section className="sec"><SectionHead title="Recommended for you" right={<><span className="sm mut">Based on what you viewed</span><RailArrows id="r-rec" /></>} /><Rail id="r-rec" list={rec} /></section> : null}
      <section className="sec"><SectionHead title="Kits from several stores" right={<Link className="a" href="/bundles">All bundles</Link>} /><div className="stg">{BUNDLES.map((b: any) => <BundleCard b={b} key={b.n} />)}</div></section>
      {show ? <LiveBar show={show} /> : null}
      <section className="sec"><SectionHead title="Featured stores" right={<Link className="a" href="/stores">All {S.length} stores</Link>} /><div className="stg">{featured.map((s: any) => <StoreTile s={s} key={s.id} />)}</div></section>
      <section className="sec"><SectionHead title="Popular in watches" right={<><Link className="a" href={searchHref({ c: 1 })}>See all</Link><RailArrows id="r-w" /></>} /><Rail id="r-w" list={L.filter((p: any) => p.c === 1)} /></section>
      <section className="sec"><SectionHead title="Popular in women's activewear" right={<><Link className="a" href={searchHref({ c: 4 })}>See all</Link><RailArrows id="r-f" /></>} /><Rail id="r-f" list={L.filter((p: any) => p.c === 4).slice(0, 12)} /></section>
      <section className="sec"><form className="sell" action="/sell"><div><h2>Run a Shopify store? List your catalogue here.</h2><p className="subc" style={{ marginTop: 4, maxWidth: '70ch' }}>Northlane is open only to Shopify stores. Connect yours, choose what to list, and get your own seller page. Stock and orders stay in sync with Shopify.</p></div>
        <div className="row nw"><span className="dom"><input id="qd" name="store" placeholder="your-store" aria-label="Store address" /><span>.myshopify.com</span></span><button className="btn" type="submit">Import store</button></div></form></section>
    </div>
  );
}
