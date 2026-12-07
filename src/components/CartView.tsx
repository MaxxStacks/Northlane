'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { usd, st, pr, shipTo, dfmt } from '@/lib/catalog';
import { cartTotals, shipNote } from '@/lib/cart';
import { accountHref, itemHref, storeHref } from '@/lib/routes';
import { useStore } from './Store';
import { Img, Logo } from './Tile';

const Summary = ({ t, count }: { t: ReturnType<typeof cartTotals>; count?: number }) => <>
  <div className="row sp"><span>{count == null ? 'Items' : `Items (${count})`}</span><span>{usd(t.sub)}</span></div><div className="row sp"><span>Shipping</span><span>{t.ship ? usd(t.ship) : 'Free'}</span></div><div className="row sp"><span>Estimated tax</span><span>{usd(t.tax)}</span></div>
  {t.disc ? <div className="row sp ok b"><span>Savings</span><span>−{usd(t.disc)}</span></div> : null}{t.used ? <div className="row sp ok b"><span>Northlane credit</span><span>−{usd(t.used)}</span></div> : null}<div className="row sp tot"><span>Order total</span><span>{usd(t.total)}</span></div></>;

/** Three-step checkout in a dialog. Simulated, as in the prototype: nothing is charged and no card details are collected. */
function Checkout() {
  const { cart, promo, dest, credit, plus, placeOrder, showModal } = useStore(), router = useRouter();
  const [step, setStep] = useState(0), [ship, setShip] = useState('std'), [pay, setPay] = useState('shop'), [useCredit, setUseCredit] = useState(false), [done, setDone] = useState<{ n: string; no: string; amt: number }[]>([]);
  if (step === 3) return <><span className="tag gr">Order placed</span><h2 style={{ marginTop: 10 }}>Thanks. Your order is confirmed.</h2><p className="mut">Prototype checkout. Nothing was charged.</p><div className="col" style={{ margin: '16px 0' }}>{done.map(o => <div className="box row sp" style={{ padding: '14px 16px' }} key={o.no}><span><b>{o.n}</b><br /><span className="sm mut">Order {o.no}</span></span><b>{usd(o.amt)}</b></div>)}</div><button className="btn full" onClick={() => { showModal(null); router.push(accountHref('buys')); }}>Track in My Northlane</button></>;
  const t = cartTotals(cart, promo, dest, credit, { ship, useCredit }, plus);
  const body = [
    <div className="col" key="a"><label className="fld" htmlFor="ck-n">Full name<input id="ck-n" defaultValue="Sample Buyer" /></label><label className="fld" htmlFor="ck-a">Address<input id="ck-a" defaultValue="100 Sample Street" /></label><div className="row nw"><label className="fld" htmlFor="ck-c" style={{ flex: 1 }}>City<input id="ck-c" defaultValue="Chicago, IL" /></label><label className="fld" htmlFor="ck-z" style={{ flex: 1 }}>ZIP<input id="ck-z" defaultValue="60601" /></label></div></div>,
    <div className="col" key="b">{[['std', `Standard, arrives ${dfmt(3)} to ${dfmt(6)}`, 'Seller rates'], ['exp', `Express, arrives ${dfmt(1)} to ${dfmt(2)}`, '+ $12.00 per seller']].map(o => <label className="box row nw" style={{ padding: '14px 16px' }} key={o[0]}><input type="radio" name="ship" value={o[0]} checked={ship === o[0]} onChange={() => setShip(o[0]!)} /><span style={{ flex: 1 }}><b>{o[1]}</b></span><span className="mut sm">{o[2]}</span></label>)}</div>,
    <div className="col" key="c">{[['shop', 'Shop Pay'], ['card', 'Card ending 4242'], ['paypal', 'PayPal'], ['klarna', `Klarna, 4 payments of ${usd(t.total / 4)}`], ['afterpay', `Afterpay, 4 payments of ${usd(t.total / 4)}`], ['sezzle', `Sezzle, 4 payments of ${usd(t.total / 4)}`], ['affirm', 'Affirm, monthly payments']].map(o => <label className="box row nw" style={{ padding: '14px 16px' }} key={o[0]}><input type="radio" name="pay" value={o[0]} checked={pay === o[0]} onChange={() => setPay(o[0]!)} /><b>{o[1]}</b></label>)}
      {credit > 0 ? <label className="box row nw" style={{ padding: '14px 16px' }}><input type="checkbox" id="ck-cr" checked={useCredit} onChange={e => setUseCredit(e.target.checked)} /><b>Use {usd(credit)} of Northlane credit</b></label> : null}<p className="sm mut">Sample payment methods. Nothing is charged and no card details are collected in this prototype.</p></div>,
  ][step];
  return <><h2>{['Ship to', 'Delivery', 'Pay with'][step]}</h2><p className="mut sm" style={{ marginBottom: 16 }}>Step {step + 1} of 3</p>{body}
    <div className="box sum" style={{ position: 'static', marginTop: 16, padding: '14px 16px' }}><Summary t={t} /></div>
    <div className="row sp" style={{ marginTop: 18 }}><button className="btn q" onClick={() => (step ? setStep(step - 1) : showModal(null))}>{step ? 'Back' : 'Cancel'}</button><button className="btn" onClick={() => { if (step < 2) setStep(step + 1); else { setDone(placeOrder({ ship, useCredit })); setStep(3); } }}>{step === 2 ? `Confirm and pay ${usd(t.total)}` : 'Continue'}</button></div></>;
}

export function CartView() {
  const { cart, promo, dest, credit, plus, cartCount, removeItem, changeQty, addOffer, toggleWatch, watch, clip, toast, showModal } = useStore();
  const [code, setCode] = useState('');
  if (!cart.length) return <div className="w"><h1 style={{ fontSize: 26, padding: '26px 0 16px' }}>Shopping cart</h1><div className="empty">Your cart is empty. <Link className="a" href="/search">Browse listings</Link></div></div>;
  const t = cartTotals(cart, promo, dest, credit, {}, plus);
  const upsell = (g: any) => {
    const s = g.s, u = s.ups.id ? pr(s.ups.id) : null; if (!u || u.off || u.fmt !== 'buy' || g.items.some((c: any) => c.id === u.id) || shipTo(u, dest) == null) return null;
    const up = +(u.price * (1 - s.ups.off / 100)).toFixed(2);
    return <div className="ups" style={{ margin: 0, border: 0, borderTop: '1px solid var(--line)', borderRadius: 0 }}><span className="ph"><Img k={u.im[0]} /></span><div style={{ minWidth: 0 }}><span className="sm mut">Add from {s.n} and save {s.ups.off}%</span><br /><b>{u.t}</b>, {usd(up)} <s>{usd(u.price)}</s></div><button className="btn sml s" onClick={() => { addOffer(u.id, s.id, up, `${s.ups.off}% off add-on`); toast('Added to your order'); }}>Add to order</button></div>;
  };
  return (
    <div className="w"><h1 style={{ fontSize: 26, padding: '26px 0 18px' }}>Shopping cart <span className="mut" style={{ fontWeight: 400, fontSize: 15, letterSpacing: 0 }}>{cartCount} items from {t.g.length} {t.g.length === 1 ? 'seller' : 'sellers'}</span></h1>
      <div className="cg"><div>{t.g.map(g => <div className="cgp" key={g.s.id}><div className="cgp-h"><Link className="row nw" href={storeHref(g.s.h)}><Logo s={g.s} c="sm2" /><b className="u">{g.s.n}</b><span className="sm mut">{g.s.fb ? g.s.pos + '% positive' : 'New seller'}</span></Link><span className={`sm ${g.ship ? 'subc' : 'ok b'}`}>{shipNote(g, dest, plus)}</span></div>
        {g.items.map((c: any) => <div className="ci" key={c.k}><Link className="ph" href={itemHref(c.id)}><Img k={c.p.im[c.v || 0]} /></Link><div><Link className="b u" style={{ fontSize: 15 }} href={itemHref(c.id)}>{c.p.t}</Link><div className="sm mut">{c.p.cond}{c.size ? `, size ${c.size}` : ''}{c.note ? `, ${c.note}` : ''}</div><button className="a sm" style={{ marginTop: 6 }} onClick={() => removeItem(c.k)}>Remove</button> <span className="mut sm">/</span> <button className="a sm" onClick={() => { if (!watch.has(c.id)) toggleWatch(c.id); removeItem(c.k); toast('Moved to your watchlist'); }}>Move to watchlist</button></div>
          <div className="row nw" style={{ justifyContent: 'flex-end' }}><span className="qty"><button onClick={() => changeQty(c.k, -1)} aria-label="Decrease">−</button><span>{c.qty}</span><button onClick={() => changeQty(c.k, 1)} aria-label="Increase">+</button></span><b style={{ minWidth: 92, textAlign: 'right', fontSize: 16 }}>{usd(c.price * c.qty)}</b></div></div>)}{upsell(g)}</div>)}</div>
        <aside className="box sum"><h2 style={{ fontSize: 18, marginBottom: 8 }}>Order summary</h2><Summary t={t} count={cartCount} />
          <form className="row nw" style={{ marginTop: 12 }} onSubmit={e => { e.preventDefault(); if (clip(code.trim().toUpperCase())) setCode(''); }}><input id="pr-c" placeholder="Promo code" aria-label="Promo code" value={code} onChange={e => setCode(e.target.value)} style={{ flex: 1, minWidth: 0, height: 38, textTransform: 'uppercase' }} /><button className="btn sml q" type="submit">Apply</button></form>{promo ? <div className="sm ok b" style={{ marginTop: 6 }}>{promo.code}: {promo.pct}% off at {st(promo.sid).n}</div> : null}<button className="btn lg full" style={{ marginTop: 16 }} onClick={() => showModal(<Checkout />)}>Go to checkout</button><p className="sm mut" style={{ marginTop: 12 }}>You pay once. Each seller ships their own items and you can track every parcel in My Northlane.</p></aside></div></div>
  );
}
