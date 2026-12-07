'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SHOWS, UPC, DN, st, pr, sp, usd, num, shipTo, flashOn } from '@/lib/catalog';
import { ago, livePrice, subscribeLive } from '@/lib/live';
import { itemHref, storeHref } from '@/lib/routes';
import { useStore } from './Store';
import { Countdown } from './Countdown';
import { Img, Logo, SectionHead, ShipText } from './Tile';

/** Re-renders the caller whenever the simulated live audience ticks. */
export function useLiveTick() { const [, set] = useState(0); useEffect(() => subscribeLive(() => set(n => n + 1)), []); }

export function LiveView() {
  useLiveTick();
  const { follow, toggleFollow, addOffer, toast, dest, reminders, toggleReminder, bump } = useStore(), router = useRouter(), sq = useSearchParams();
  const [selId, setSel] = useState(+(sq.get('show') || 1)), [say, setSay] = useState(''), chat = useRef<HTMLDivElement>(null);
  const on = SHOWS.filter((x: any) => x.on && st(x.sid).status === 'Active'), lv = on.find((x: any) => x.id === selId) || on[0];
  const n = lv?.chat.length || 0;
  useEffect(() => { if (chat.current) chat.current.scrollTop = chat.current.scrollHeight; }, [n]);
  const add = (p: any, go?: boolean) => {
    if (shipTo(p, dest) == null) { toast(`${sp(p).n} does not ship to ${DN[dest]}`); return; }
    const price = livePrice(lv, p); addOffer(p.id, p.s, price, 'live show price'); lv.orders++; lv.sales = +(lv.sales + price).toFixed(2);
    if (go) router.push('/cart'); else { toast(`Added at the show price, ${usd(price)}`); bump(); }
  };
  const tile = (x: any, flag: [string, React.CSSProperties?], sub: string) => <article className="t" key={x.id}><Link className="ph" href={itemHref(x.id)}><Img k={x.im[0]} alt={x.t} /><span className="flag" style={flag[1]}>{flag[0]}</span></Link><Link className="t-t" href={itemHref(x.id)}>{x.t}</Link><div>{sub ? <div className="sm mut" suppressHydrationWarning>{sub}</div> : null}<div className="pr">{usd(livePrice(lv, x))} <s>{usd(x.price)}</s></div><div className="sm subc"><ShipText p={x} dest={dest} /></div><button className="btn sml s" style={{ marginTop: 8 }} onClick={() => add(x)}>Add at show price</button></div></article>;
  let room: React.ReactNode = <div className="empty">No store is live right now. Set a reminder for an upcoming show below.</div>;
  if (lv) {
    const s = st(lv.sid), p = pr(lv.pin), lp = livePrice(lv, p), ok = (x: any) => x && !x.off, d = lv.off + (flashOn(lv) ? 5 : 0);
    const hist = lv.hist.map((h: any) => ({ p: pr(h.id), at: h.at })).filter((h: any) => ok(h.p)), shown = new Set(lv.hist.map((h: any) => h.id).concat(lv.pin)), next = lv.ids.map(pr).filter((x: any) => ok(x) && !shown.has(x.id));
    room = <><div className="lv"><div><div className="lv-v">{lv.src ? <video src={/^(blob:|\/)/.test(lv.src) ? lv.src : '/' + lv.src} autoPlay muted loop playsInline /> : <img src={`/img/${p.im[0]}.jpg`} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }} />}<span className="lv-t"><span className="tag rd">Live</span> <span data-lvw={lv.id} suppressHydrationWarning>{num(lv.viewers)}</span> watching</span></div>
      <div className="row sp" style={{ marginTop: 14 }}><Link className="row nw" href={storeHref(s.h)}><Logo s={s} /><span><b style={{ fontSize: 17 }}>{lv.title}</b><br /><span className="sm subc">{s.n}{lv.sample ? ', sample broadcast for this prototype' : ', live now'}</span></span></Link><button className={`btn sml ${follow.has(s.id) ? 'q' : 's'}`} onClick={() => toggleFollow(s.id)}>{follow.has(s.id) ? 'Saved' : 'Save seller'}</button></div>
      <div className="box row sp" style={{ marginTop: 14 }}><Link className="row nw" href={itemHref(p.id)}><span className="ph" style={{ width: 72, borderRadius: 8, flex: 'none' }}><Img k={p.im[0]} /></span><span><span className="sm mut">Shown now</span><br /><b>{p.t}</b><br /><span className="pr">{usd(lp)} <s>{usd(p.price)}</s></span> <span className="tag rd">{d}% off during the show</span>{flashOn(lv) ? <> <span className="sm red b">Flash deal ends in <Countdown end={lv.flash} raw /></span></> : null}</span></Link>
        <div className="row"><button className="btn sml s" onClick={() => add(p)}>Add to cart</button><button className="btn sml" onClick={() => add(p, true)}>Buy at show price</button></div></div>
      {lv.hist.length ? <div className="row sp sm" style={{ marginTop: 10, padding: '10px 14px', background: 'var(--tile)', borderRadius: 10 }}><span><span className="tag" style={{ background: 'var(--ink)', color: '#fff' }}>Recently live</span> {lv.hist.length} {lv.hist.length === 1 ? 'product was' : 'products were'} shown before you joined, most recently {pr(lv.hist[0].id).t}.</span><button className="a" onClick={() => document.getElementById('lv-recent')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>See what you missed</button></div> : null}</div>
      <aside className="box lv-c"><b>Live chat</b><div id="lv-chat" ref={chat} className="lv-m" suppressHydrationWarning>{lv.chat.map((m: any, i: number) => <div className="sm" style={{ padding: '5px 0' }} key={i}><b>{m[0]}</b>{m[2] ? <> <span className="tag">Host</span></> : null}<br />{m[1]}</div>)}</div><form className="row nw" onSubmit={e => { e.preventDefault(); lv.chat.push(['You', say]); setSay(''); }}><input id="lv-in" placeholder={`Ask ${s.n} something`} aria-label="Chat message" required value={say} onChange={e => setSay(e.target.value)} style={{ flex: 1, minWidth: 0 }} /><button className="btn sml" type="submit">Send</button></form></aside></div>
      {hist.length ? <section className="sec" id="lv-recent"><SectionHead title="Recently live" right={<span className="sm mut">Shown before you joined. Still at the show price until the stream ends.</span>} /><div className="g">{hist.map((h: any) => tile(h.p, ['Recently live', { background: 'var(--ink)' }], `Shown ${ago(h.at)}`))}</div></section> : null}
      {next.length ? <section className="sec"><SectionHead title="Coming up in this show" /><div className="g">{next.map((x: any) => tile(x, [`${d}% off live`], ''))}</div></section> : null}</>;
  }
  return (
    <div className="w"><div className="crumb"><Link href="/">Home</Link> / Live</div>{on.length > 1 ? <div className="row" style={{ marginBottom: 16 }}>{on.map((x: any) => <button className={`chip ${x.id === lv.id ? 'on' : ''}`} onClick={() => setSel(x.id)} key={x.id}><span className="tag rd" style={{ padding: '0 5px' }}>Live</span> {st(x.sid).n}: {x.title}</button>)}</div> : null}
      {room}
      <section className="sec"><SectionHead title="Upcoming shows" /><table className="dt"><tbody>{UPC.map((u: string[], i: number) => <tr key={i}><td><b>{u[1]}</b><br /><span className="sm mut">{u[0]}</span></td><td>{u[2]}</td><td className="r"><button className={`btn sml ${reminders.has(i) ? 'q' : 's'}`} onClick={() => toggleReminder(i)}>{reminders.has(i) ? 'Reminder set' : 'Remind me'}</button></td></tr>)}</tbody></table></section></div>
  );
}
