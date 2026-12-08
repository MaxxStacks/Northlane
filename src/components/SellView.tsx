'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CAT, S, P, POOL, mk, shipCfg, shipProp, st, usd } from '@/lib/catalog';
import { storeHref } from '@/lib/routes';
import { useStore } from './Store';
import { Img } from './Tile';

export const scoreCol = (n: number) => (n >= 80 ? 'var(--ok)' : n >= 60 ? '#b54708' : 'var(--red)');
const clean = (v: string) => v.trim().toLowerCase().replace(/\.myshopify\.com$/, '').replace(/[^a-z0-9-]/g, '');
const title = (d: string) => d.split('-').filter(Boolean).map(w => w[0]!.toUpperCase() + w.slice(1)).join(' ');
const LINES = ['Reading products', 'Pulling variants and stock levels', 'Copying product photos', 'Mapping collections to marketplace categories', 'Checking shipping and return policies'];

/**
 * Import-your-store flow. Simulated end to end: no Shopify connection is made, the "authorization"
 * screen is a stand-in, and the catalogue is a fixed sample. Each store address entered is kept as a lead.
 */
export function SellView() {
  const sq = useSearchParams(), { addLead, markLead, setMyStore, myStore, setHubTab, setImportDomain, toast, bump } = useStore();
  const first = clean(sq.get('store') || '');
  const [step, setStep] = useState(0), [auth, setAuth] = useState(first.length > 1), [domain, setDomain] = useState(first), [name, setName] = useState(title(first)), [input, setInput] = useState(first), [err, setErr] = useState('');
  const [prog, setProg] = useState(0), [items, setItems] = useState<any[]>([]), [loc, setLoc] = useState('Toronto, Ontario'), [tag, setTag] = useState('Independent store, now selling on Northlane.'), [perr, setPerr] = useState('');
  const lead = useRef(false);
  useEffect(() => { if (first.length > 1 && !lead.current) { lead.current = true; addLead(first, 'Home page form'); } }, [first, addLead]);
  useEffect(() => {
    if (step !== 1) return; const iv = setInterval(() => setProg(p => Math.min(100, p + 4)), 110); return () => clearInterval(iv);
  }, [step]);
  useEffect(() => {
    if (step !== 1 || prog < 100) return;
    setItems(POOL.map((r: any, i: number) => ({ t: r[0], im: r[1], price: r[2], c: r[3], sub: r[4], stock: 6 + i * 5, on: true, sc: 30 + (r[0].length >= 20 ? 10 : 0) + (i % 3) * 10 })));
    const t = setTimeout(() => setStep(2), 400); return () => clearTimeout(t);
  }, [step, prog]);
  const connect = (e: React.FormEvent) => { e.preventDefault(); const d = clean(input); if (d.length < 2) { setErr('Enter your store address, for example your-store.'); return; } addLead(d, 'Import page'); setDomain(d); setName(title(d)); setErr(''); setAuth(true); };
  const publish = (e: React.FormEvent) => {
    e.preventDefault(); const on = items.filter(x => x.on), n = name.trim() || title(domain);
    if (!on.length) { setPerr('Select at least one product to list.'); return; }
    let h = n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-store'; while (S.some((s: any) => s.h === h)) h += '-2';
    const s: any = { id: S.length + 1, h, n, loc: loc.trim() || 'Toronto, Ontario', since: new Date().getFullYear(), pos: 0, fb: 0, sold: 0, fol: 0, ship: '2 business days', d: [0, 0, 0, 0], pay: { shop: 1, klarna: 1, afterpay: 1, sezzle: 1, affirm: 1 }, plan: 'Starter', status: 'Active', feat: false, gmv: 0, fx: { auc: 1, offers: 1, video: 1, qa: 1, alerts: 1 }, tag: tag.trim() };
    Object.assign(s, { coupons: [], vol: false, aff: { on: 1, rate: 8 }, ann: '', hero: 0, fixes: 3, revImp: false, revPush: false, exps: [], tick: { on: 0, msgs: [] }, promos: [], ups: { id: 0, off: 10 } }); shipCfg(s, -1); S.push(s);
    on.forEach(it => { const p = mk([it.t, s.id, it.c, it.sub, it.price, 0, it.im], P.length); p.t = it.t; p.stock = it.stock; p.sold = 0; p.watchers = 0; p.dist = [0, 0, 0, 0, 0]; p.revs = []; Object.assign(p, { descLen: 120, noGtin: false, specOk: false, boost: 0, qa: [] }); shipProp(p); P.push(p); });
    setMyStore(s.id); setHubTab('audit'); setImportDomain(domain); markLead(domain, 'Onboarded'); setStep(3); toast(`${on.length} listings published`); bump();
  };
  const names = ['Connect store', 'Import catalogue', 'Review listings', 'Go live'];
  const shown = LINES.filter((_, i) => prog >= (i + 1) * 18);
  let b: React.ReactNode;
  if (step === 0 && !auth) b = <div className="two"><form className="box col" onSubmit={connect} style={{ gap: 16 }}><h2 style={{ fontSize: 19 }}>Connect your Shopify store</h2><label className="fld" htmlFor="im-dom">Store address<span className="dom"><input id="im-dom" placeholder="your-store" value={input} onChange={e => setInput(e.target.value)} autoComplete="off" /><span>.myshopify.com</span></span></label><div className="err" id="im-err" style={{ marginTop: -10 }}>{err}</div>
    <button className="btn lg" type="submit" style={{ alignSelf: 'flex-start' }}>Connect store</button><p className="sm mut">You approve access on the next screen. Nothing is listed until you publish.</p></form>
    <div className="col"><div className="box"><b>What comes across</b><dl className="spec" style={{ gridTemplateColumns: '1fr', marginTop: 6 }}><div><dt>Catalogue</dt><dd>Products, variants, photos and descriptions</dd></div><div><dt>Pricing</dt><dd>Prices and compare-at prices</dd></div><div><dt>Inventory</dt><dd>Stock levels, synced both ways</dd></div><div style={{ border: 0 }}><dt>Policies</dt><dd>Shipping and return policies</dd></div></dl></div>
      <div className="box"><b>Who can sell here</b><p className="subc" style={{ marginTop: 4 }}>Stores on an active Shopify plan with published policies. Sample terms for this prototype: no listing fee, 6% final value fee.</p></div></div></div>;
  else if (step === 0) b = <div className="box col" style={{ maxWidth: 580, gap: 14 }}><span className="tag" style={{ alignSelf: 'flex-start' }}>Simulated authorization screen</span><h2 style={{ fontSize: 19 }}>Northlane is asking for access to {domain}.myshopify.com</h2>
    <dl className="spec" style={{ gridTemplateColumns: '1fr' }}><div><dt>Read</dt><dd>Products, variants and images</dd></div><div><dt>Read and write</dt><dd>Inventory levels</dd></div><div><dt>Read</dt><dd>Shipping and return policies</dd></div><div><dt>Write</dt><dd>Orders, when a marketplace sale happens</dd></div></dl>
    <p className="sm mut">Customer data and payouts stay in Shopify. You can disconnect at any time.</p><div className="row"><button className="btn lg" onClick={() => { setProg(0); setStep(1); }}>Approve access</button><button className="btn lg q" onClick={() => setAuth(false)}>Cancel</button></div></div>;
  else if (step === 1) b = <div className="box col" style={{ maxWidth: 660, gap: 16 }}><h2 style={{ fontSize: 19 }}>Importing {domain}.myshopify.com</h2><div className="prog"><i id="im-bar" style={{ width: `${prog}%` }} /></div><div className="log" id="im-log">{shown.map(l => <div key={l}><span className="plus" style={{ margin: 0 }}>✓</span>{l}</div>)}</div></div>;
  else if (step === 2) b = <form className="col" style={{ gap: 18 }} onSubmit={publish}><div className="box"><div className="kp" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}><label className="fld" htmlFor="im-name">Store name<input id="im-name" value={name} onChange={e => setName(e.target.value)} required /></label><label className="fld" htmlFor="im-loc">Ships from<input id="im-loc" value={loc} onChange={e => setLoc(e.target.value)} /></label><label className="fld" htmlFor="im-tag">Store description<input id="im-tag" value={tag} onChange={e => setTag(e.target.value)} /></label></div></div>
    <div className="box"><div className="row sp" style={{ marginBottom: 6 }}><b>{items.length} products found</b><span className="sm mut">Each product was analysed on import. Average listing score {Math.round(items.reduce((a, x) => a + x.sc, 0) / items.length)} of 100. Fixes will be waiting in your seller hub. Sample catalogue.</span></div><div className="scroll"><table className="dt" style={{ minWidth: 640 }}><tbody><tr><th>List</th><th>Product</th><th>Marketplace category</th><th className="r">Price</th><th className="r">Stock</th><th className="r">Audit score</th></tr>
      {items.map((it, i) => <tr key={it.t}><td><input type="checkbox" id={`im-c${i}`} checked={it.on} onChange={() => setItems(l => l.map((x, k) => (k === i ? { ...x, on: !x.on } : x)))} aria-label={`List ${it.t}`} /></td><td><span className="row nw"><span className="ph"><Img k={it.im} /></span><b>{it.t}</b></span></td><td>{CAT[it.c]}, {it.sub}</td><td className="r">{usd(it.price)}</td><td className="r">{it.stock}</td><td className="r"><b style={{ color: scoreCol(it.sc) }}>{it.sc}</b></td></tr>)}</tbody></table></div></div>
    <div className="row"><button className="btn lg" type="submit" id="im-pub">Publish {items.filter(x => x.on).length} listings</button><span className="err" id="im-perr">{perr}</span></div></form>;
  else { const s = st(myStore); b = <div className="box col" style={{ maxWidth: 660, gap: 14 }}><span className="tag gr" style={{ alignSelf: 'flex-start' }}>Live</span><h2 style={{ fontSize: 24 }}>{s.n} is live on Northlane</h2><p className="subc">{P.filter((p: any) => p.s === myStore).length} listings are published and in sync. Buyers can find them in search right now.</p>
    <div className="row"><Link className="btn lg" href={storeHref(s.h)}>View your seller page</Link><Link className="btn lg s" href="/seller">See your listing audit</Link></div></div>; }
  return (
    <div className="w"><div className="crumb"><Link href="/">Home</Link> / Sell</div><h1 style={{ fontSize: 28, marginBottom: 4 }}>Import your Shopify store</h1><p className="subc" style={{ marginBottom: 18 }}>Four steps, a few minutes. Your Shopify store stays the source of truth.</p>
      <div className="steps">{names.map((n, i) => <div className={`step ${i < step ? 'dn' : i === step ? 'on' : ''}`} key={n}><i>{i < step ? '✓' : i + 1}</i>{n}</div>)}</div>{b}</div>
  );
}
