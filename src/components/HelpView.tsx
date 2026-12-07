'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { pr, sp, usd } from '@/lib/catalog';
import { ARTS, ISSUES } from '@/lib/help';
import { accountHref } from '@/lib/routes';
import { useStore } from './Store';
import { useChat } from './Chat';
import { ChevR } from './icons';
import { Img } from './Tile';

export function HelpView() {
  const { cases } = useStore(), { openChat } = useChat();
  const [HQ, setHQ] = useState(''), [HT, setHT] = useState('');
  const topics = [...new Set(ARTS.map(a => a[0]))], q = HQ.trim().toLowerCase();
  const l = ARTS.filter(a => (!HT || a[0] === HT) && (!q || q.split(/\s+/).every(w => (a[1] + ' ' + a[2] + ' ' + a[0]).toLowerCase().includes(w))));
  return (
    <div className="w"><div className="crumb"><Link href="/">Home</Link> / Help and support</div>
      <div className="hp-h"><h1>How can we help?</h1><p className="subc" style={{ margin: '6px 0 18px' }}>Northlane support covers your account, payments, protection and cases. For a question about an item, the store that sells it answers fastest.</p>
        <input id="hq" type="search" value={HQ} onChange={e => setHQ(e.target.value)} placeholder="Search help, for example “refund” or “late delivery”" aria-label="Search help" /></div>
      <div className="row" style={{ marginBottom: 26 }}><button className={`chip ${HT ? '' : 'on'}`} onClick={() => setHT('')}>All topics</button>{topics.map(t => <button className={`chip ${HT === t ? 'on' : ''}`} onClick={() => setHT(t)} key={t}>{t} <span style={{ opacity: .6 }}>{ARTS.filter(a => a[0] === t).length}</span></button>)}</div>
      <div className="two" style={{ gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 40, paddingBottom: 20 }}><div><h2 style={{ fontSize: 20, marginBottom: 6 }}>Common questions</h2><div id="arts">{l.length ? l.map(a => <details className="acc" key={a[1]}><summary><span>{a[1]}<span className="sm mut" style={{ marginLeft: 10 }}>{a[0]}</span></span><ChevR /></summary><p>{a[2]}</p></details>) : <div className="empty">No articles match “{HQ}”. Try fewer words, or contact us using the options on the right.</div>}</div></div>
        <aside className="col" style={{ gap: 14, alignSelf: 'start' }}><h2 style={{ fontSize: 20 }}>Who to contact</h2>
          <div className="box col" style={{ gap: 8 }}><b>A question about an item or an order</b><span className="subc">Sizing, stock, delivery dates, changing an order. The store handles these and replies by message.</span><Link className="btn sml q" style={{ alignSelf: 'flex-start' }} href={accountHref('buys')}>Find the order and message the seller</Link></div>
          <div className="box col" style={{ gap: 8 }}><b>A problem the seller has not fixed</b><span className="subc">Not received, damaged, not as described, or a refund that did not arrive. Northlane reviews the case and decides.</span><Link className="btn sml" style={{ alignSelf: 'flex-start' }} href="/help/case">Open a case</Link></div>
          <div className="box col" style={{ gap: 8 }}><b>Your account, payments or the marketplace</b><span className="subc">Sign-in, charges, bidding rules, how protection works.</span><button className="btn sml s" style={{ alignSelf: 'flex-start' }} onClick={() => openChat('nl')}>Chat with Northlane support</button></div>
          <Link className="a" href={accountHref('cases')}>View your cases ({cases.filter(c => c.mine).length})</Link></aside></div></div>
  );
}

/** Case form. Opening a case adds it to the buyer's cases; the store notification is simulated. */
export function CaseNewView() {
  const { orders, cases, updateCases, toast } = useStore(), { openChat } = useChat(), router = useRouter(), sq = useSearchParams();
  const [CN, setCN] = useState(Math.min(+(sq.get('order') || 0) || 0, Math.max(0, orders.length - 1))), [type, setType] = useState(ISSUES[0]!), [want, setWant] = useState('Refund'), [d, setD] = useState(''), [files, setFiles] = useState(0);
  if (!orders.length) return <div className="w sec"><div className="empty">You have no purchases yet, so there is nothing to open a case about. <Link className="a" href="/help">Back to help</Link></div></div>;
  const o = orders[Math.min(CN, orders.length - 1)], p = pr(o.id), s = sp(p);
  const open = (e: React.FormEvent) => {
    e.preventDefault();
    const c = { no: 'C-' + (20430 + cases.length * 7), mine: true, pid: p.id, s: s.id, order: o.no, amt: o.total, type, want, st: 'Awaiting seller', opened: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), log: [{ who: 'You', txt: d.trim() + (files ? ` (${files} photo${files > 1 ? 's' : ''} attached)` : ''), t: 'just now' }, { who: 'nl', txt: `Case opened. ${s.n} has been notified by email and in their seller hub, and has 48 hours to respond. If it is not resolved, we review and decide.`, t: 'just now' }] };
    updateCases(l => [c, ...l]); toast(`Case ${c.no} opened`); router.push(`${accountHref('cases')}&case=${c.no}`);
  };
  return (
    <div className="w"><div className="crumb"><Link href="/">Home</Link> / <Link href="/help">Help and support</Link> / Open a case</div><h1 style={{ fontSize: 28, marginBottom: 4 }}>Open a case with Northlane</h1><p className="subc" style={{ marginBottom: 22, maxWidth: '70ch' }}>A case brings Northlane into a problem with an order. The store gets 48 hours to put it right. If they do not, we review it and decide.</p>
      <div className="two" style={{ gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 40, paddingBottom: 30 }}><form className="col" style={{ gap: 26 }} onSubmit={open}>
        <div><h2 style={{ fontSize: 17, marginBottom: 10 }}>1. Which order is this about?</h2><div className="col" style={{ gap: 8 }}>{orders.slice(0, 5).map((x, i) => { const xp = pr(x.id); return <label className="box row nw" style={{ padding: '12px 14px' }} key={i}><input type="radio" name="c-o" value={i} checked={i === Math.min(CN, orders.length - 1)} onChange={() => setCN(i)} /><span className="ph" style={{ width: 52, borderRadius: 8, flex: 'none' }}><Img k={xp.im[0]} /></span><span style={{ flex: 1, minWidth: 0 }}><b>{xp.t}</b><br /><span className="sm mut">{sp(xp).n}, order {x.no}, {x.date}</span></span><b>{usd(x.total)}</b></label>; })}</div></div>
        <div><h2 style={{ fontSize: 17, marginBottom: 10 }}>2. What went wrong?</h2><div className="row">{ISSUES.map(t => <label className="chip" key={t}><input type="radio" name="c-t" value={t} checked={type === t} onChange={() => setType(t)} />{t}</label>)}</div></div>
        <div><h2 style={{ fontSize: 17, marginBottom: 10 }}>3. Tell us what happened</h2><label className="fld" htmlFor="c-d">Details<textarea id="c-d" rows={4} required value={d} onChange={e => setD(e.target.value)} placeholder="What you expected, what you received, and what the seller said if you contacted them" /></label><label className="fld" htmlFor="c-f" style={{ marginTop: 10 }}>Photos, optional<input id="c-f" type="file" accept="image/*" multiple onChange={e => setFiles(e.target.files?.length || 0)} style={{ height: 'auto', padding: '9px 12px' }} /></label></div>
        <div><h2 style={{ fontSize: 17, marginBottom: 10 }}>4. What would put it right?</h2><div className="row">{['Refund', 'Replacement', 'Return label', 'Not sure'].map(t => <label className="chip" key={t}><input type="radio" name="c-w" value={t} checked={want === t} onChange={() => setWant(t)} />{t}</label>)}</div></div>
        <div className="row"><button className="btn lg" type="submit">Open case</button><Link className="btn lg q" href="/help">Cancel</Link></div></form>
        <aside className="col" style={{ gap: 14, alignSelf: 'start' }}><div className="box col" style={{ gap: 10 }}><b>Have you messaged {s.n}?</b><span className="subc">Stores resolve most problems the same day, and it is the fastest route to a replacement.</span><button className="btn sml s" style={{ alignSelf: 'flex-start' }} onClick={() => openChat(s.id)}>Message the seller first</button></div>
          <div className="box"><b>How a case works</b><table className="dt" style={{ marginTop: 4 }}><tbody><tr><td className="b" style={{ width: '1%' }}>1</td><td>You open the case. The store is notified by email and in their seller hub.</td></tr><tr><td className="b">2</td><td>The store has 48 hours to respond with a fix.</td></tr><tr><td className="b">3</td><td>If it is not resolved, a person at Northlane reviews the order, messages and photos.</td></tr><tr><td className="b">4</td><td>We decide. If you are covered, the refund goes to your original payment method.</td></tr></tbody></table></div></aside></div></div>
  );
}
