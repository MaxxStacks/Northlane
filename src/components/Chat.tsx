'use client';
import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { TH, st, pr, usd, cur } from '@/lib/catalog';
import { itemHref, storeHref } from '@/lib/routes';
import { Img, Logo } from './Tile';

type Msg = { me: boolean; txt: string; t: string };
type Who = number | 'nl';
type Ctx = { openChat(who: Who, itemId?: number): void; threads: Record<string, Msg[]> };
const C = createContext<Ctx | null>(null);
export const useChat = () => { const c = useContext(C); if (!c) throw new Error('ChatProvider missing'); return c; };

function supportReply(q: string) {
  return /person|human|agent|someone/.test(q) ? 'Cases are handled by people. Open a case and someone at Northlane reviews the order, the messages and any photos, usually within one business day.' : /where|track|arriv|late|deliver/.test(q) ? 'Your orders and tracking are under My Northlane, Purchases. If a parcel is late, message the seller first. If it is not fixed within 48 hours, open a case and we step in.' : /return|refund|money back/.test(q) ? 'You have 30 days from delivery to return an item. The store sends a prepaid label and the refund goes to your original payment method once the parcel is scanned. If a refund has not arrived, open a case.' : /charge|twice|payment|card|klarna|afterpay|affirm|sezzle/.test(q) ? 'A pending authorisation can look like a second charge and usually drops off in a few days. If two charges have posted, open a case and choose “Charged incorrectly” so our team can look at the payment.' : /bid|auction|offer/.test(q) ? 'Bids are binding and cannot be withdrawn. Offers can be accepted, countered or declined by the store, and an accepted offer goes into your cart at that price.' : /sell|store|shopify|import/.test(q) ? 'Northlane is open to Shopify stores. Use Import your store in the menu to connect one and choose what to list.' : 'I can help with orders, returns, payments, bidding and how protection works. For anything about a specific item, the seller is the fastest route.';
}
function sellerReply(q: string, s: any, p: any) {
  return /stock|available/.test(q) ? (p ? `Yes, we have ${p.stock} of the ${p.t} ready to ship.` : 'Yes, everything listed is in stock. Stock here is synced with our store.') : /deliver|ship|arriv|combine/.test(q) ? `We dispatch within ${s.ship} from ${s.loc}. Orders with several items ship together, and shipping is free over $75.` : /return|refund/.test(q) ? 'You have 30 days from delivery. We email a prepaid label and refund as soon as the parcel is scanned.' : /size|fit|small|large/.test(q) ? 'It runs true to size. If you are between sizes, go one up. Exchanges are free.' : /bulk|wholesale|discount|offer/.test(q) ? 'We can do a better price on five or more. Send an offer on the listing and we will accept it from here.' : 'Thanks for reaching out. Let me check on that and get back to you shortly.';
}

/**
 * Docked conversation panel. A store thread goes to that store (and, in production, is forwarded
 * to the store's email); 'nl' is Northlane support. Replies are simulated until messaging is built.
 */
export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false), [who, setWho] = useState<Who>(0), [item, setItem] = useState(0), [typing, setTyping] = useState(false), [text, setText] = useState('');
  const [threads, setThreads] = useState<Record<string, Msg[]>>(() => JSON.parse(JSON.stringify(TH)));
  const body = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null), cur0 = useRef<Who>(0);
  const openChat = useCallback((w: Who, itemId = 0) => { const p = itemId ? pr(itemId) : null; setWho(w); cur0.current = w; setItem(p && p.s === w ? p.id : 0); setTyping(false); setOpen(true); setTimeout(() => input.current?.focus(), 0); }, []);
  const th = threads[String(who)] || [];
  useEffect(() => { if (body.current) body.current.scrollTop = body.current.scrollHeight; }, [th.length, typing, open, who]);
  const nl = who === 'nl', s = nl || !who ? null : st(who), p = item ? pr(item) : null;
  const send = (raw: string) => {
    const txt = raw.trim(); if (!txt) return; const key = String(who), sid = who;
    setThreads(t => ({ ...t, [key]: [...(t[key] || []), { me: true, txt, t: 'just now' }] })); setTyping(true); setText('');
    const r = nl ? supportReply(txt.toLowerCase()) : sellerReply(txt.toLowerCase(), s, p);
    setTimeout(() => { setThreads(t => ({ ...t, [key]: [...(t[key] || []), { me: false, txt: r, t: 'just now' }] })); if (cur0.current === sid) setTyping(false); }, 1500);
  };
  const name = nl ? 'Northlane support' : s?.n ?? '';
  const chips = nl ? ['Where is my order?', 'How do returns work?', 'I was charged twice', 'Talk to a person'] : ['Is this in stock?', 'How long is delivery?', 'Can you combine shipping?', 'What is your return policy?'];
  const value = useMemo(() => ({ openChat, threads }), [openChat, threads]);
  return (
    <C.Provider value={value}>{children}
      <aside id="chat" className="chat" hidden={!open} aria-label="Conversation with seller">{open && (nl || s) ? <>
        <div className="chat-h">{nl ? <span className="lgo" style={{ background: 'var(--blue)' }}>N</span> : <Logo s={s} />}<div style={{ flex: 1, minWidth: 0 }}><div className="sm mut" style={{ lineHeight: 1.2 }}>{nl ? 'Marketplace support' : 'Message the seller'}</div><b style={{ fontSize: 15.5 }}>{name}</b><div className="sm subc"><span className="live" />{nl ? 'Automated assistant. Cases are reviewed by our team.' : `Usually replies within an hour${s.fb ? `, ${s.pos}% positive` : ''}`}</div></div>{nl ? <Link className="btn sml q" href="/help">Help</Link> : <Link className="btn sml q" href={storeHref(s.h)}>Store</Link>}<button className="arr" onClick={() => setOpen(false)} aria-label="Close conversation">✕</button></div>
        <div className="chat-n">{nl ? <>You are talking to <b>Northlane</b>, the marketplace. For a question about an item, message the seller from the listing or your order.</> : <>You are messaging <b>{name}</b> directly. The store reads and answers these messages, not Northlane.</>}</div>
        {p ? <Link className="chat-c" href={itemHref(p.id)}><span className="ph"><Img k={p.im[0]} /></span><span style={{ minWidth: 0 }}><span className="mut">Asking about</span><br /><b>{p.t}</b>, {usd(cur(p))}</span></Link> : null}
        <div className="chat-b" id="ch-b" ref={body}>{th.length ? null : <p className="subc" style={{ textAlign: 'center', margin: 'auto 12px', maxWidth: '34ch' }}>{nl ? 'Ask about your account, payments, bidding or how protection works.' : `Ask ${name} about sizing, stock, shipping or a bulk order. Your message goes to the store's team, and their replies are saved in My Northlane.`}</p>}
          {th.map((m, i) => <div key={i} style={{ display: 'contents' }}><div className={`bub ${m.me ? 'me' : ''}`}>{m.txt}</div><div className={`bub-t ${m.me ? 'me' : ''}`}>{m.me ? (nl ? `You, ${m.t}` : `You, ${m.t}. Sent to the store's inbox and email`) : `${name}, ${m.t}`}</div></div>)}
          {typing ? <div className="bub"><span className="typ" aria-label="Typing"><i /><i /><i /></span></div> : null}</div>
        <div className="chat-q">{chips.map(q => <button className="chip" onClick={() => send(q)} key={q}>{q}</button>)}{nl ? <Link className="chip" style={{ borderColor: 'var(--blue)', color: 'var(--blue)' }} href="/help/case">Open a case</Link> : null}</div>
        <form className="chat-f" onSubmit={e => { e.preventDefault(); send(text); }}><textarea id="ch-t" rows={1} ref={input} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }} placeholder={`Message ${name}`} aria-label={`Message to ${name}`} /><button type="submit" aria-label={`Send to ${name}`}><svg width="18" height="18" viewBox="0 0 18 18"><path d="M2 9l14-7-5 14-2.5-5.5z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /></svg></button></form>
        {nl ? null : <div className="sm mut" style={{ padding: '0 16px 12px', marginTop: -4 }}>Problem with an order the store has not resolved? <Link className="a" href="/help/case">Open a case with Northlane</Link>.</div>}
      </> : null}</aside>
    </C.Provider>
  );
}
