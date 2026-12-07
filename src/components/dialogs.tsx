'use client';
import { useEffect, useRef, useState } from 'react';
import { pr, sp, usd } from '@/lib/catalog';
import { useStore } from './Store';

/** Best-offer dialog. The seller's answer is simulated with the prototype's rules: 90% accepts, 75% counters. */
export function OfferDialog({ id }: { id: number }) {
  const p = pr(id), { addItem, addOfferRecord, acceptCounter, showModal, toast } = useStore();
  const [v, setV] = useState(''), [out, setOut] = useState<{ counter?: number; declined?: boolean }>({}), input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const send = (e: React.FormEvent) => {
    e.preventDefault(); const n = +v; if (!n) return;
    if (n >= p.price * .9) { const a = Math.min(n, p.price); addOfferRecord({ id: p.id, amt: a, st: 'Accepted' }); addItem(p.id, 1, { price: a, note: 'offer accepted' }); showModal(null); toast(`Offer accepted at ${usd(a)}. Added to cart`); }
    else if (n >= p.price * .75) { const c = Math.round(p.price * .93); addOfferRecord({ id: p.id, amt: n, st: `Countered at ${usd(c)}` }); setOut({ counter: c }); }
    else { addOfferRecord({ id: p.id, amt: n, st: 'Declined' }); setOut({ declined: true }); }
  };
  return <><h2>Make an offer</h2><p className="mut">{p.t}, listed at {usd(p.price)}</p><form className="col" style={{ marginTop: 16 }} onSubmit={send}><label className="fld" htmlFor="of-in">Your offer, in USD<input id="of-in" ref={input} type="number" min="1" step="1" placeholder={String(Math.round(p.price * .9))} required value={v} onChange={e => setV(e.target.value)} /></label>
    <div id="of-out" className="sm">{out.counter ? <div className="box col" style={{ padding: '14px 16px' }}><b>The seller countered at {usd(out.counter)}</b><button type="button" className="btn" onClick={() => { acceptCounter(p.id); addItem(p.id, 1, { price: out.counter, note: 'counter-offer accepted' }); showModal(null); toast('Counter-offer accepted. Added to cart'); }}>Accept {usd(out.counter)}</button></div> : out.declined ? <span className="red">Declined. This seller considers offers from {usd(Math.ceil(p.price * .75))}.</span> : null}</div>
    <div className="row sp"><button type="button" className="btn q" onClick={() => showModal(null)}>Cancel</button><button className="btn" type="submit">Send offer</button></div></form></>;
}

/** Review dialog with an optional photo or video. The review is added to the sample catalogue in memory. */
export function ReviewDialog({ id, onPosted }: { id: number; onPosted?: () => void }) {
  const p = pr(id), { orders, showModal, toast, bump } = useStore();
  const [stars, setStars] = useState(5), [title, setTitle] = useState(''), [txt, setTxt] = useState(''), file = useRef<HTMLInputElement>(null);
  const post = (e: React.FormEvent) => {
    e.preventDefault(); const f = file.current?.files?.[0];
    p.revs.unshift({ who: 'Sample Buyer', stars, title: title.trim(), txt: txt.trim(), when: 'just now', ver: orders.some(o => o.id === p.id), user: true, h: 0, media: f ? URL.createObjectURL(f) : '', video: !!f && f.type.startsWith('video') });
    p.dist[5 - stars]++; showModal(null); toast('Review posted'); bump(); onPosted?.();
  };
  return <><h2>Write a review</h2><p className="mut">{p.t}</p><form className="col" style={{ marginTop: 16 }} onSubmit={post}><div><div className="sm b" style={{ marginBottom: 6 }}>Your rating</div><div className="row">{[5, 4, 3, 2, 1].map(n => <label className="chip" key={n}><input type="radio" name="rv-s" value={n} checked={stars === n} onChange={() => setStars(n)} />{n} star{n > 1 ? 's' : ''}</label>)}</div></div> <label className="fld" htmlFor="rv-t">Headline<input id="rv-t" required maxLength={80} placeholder="Sum it up in a few words" value={title} onChange={e => setTitle(e.target.value)} /></label><label className="fld" htmlFor="rv-x">Your review<textarea id="rv-x" rows={4} required placeholder="What did you like or not like? How does it fit, feel or hold up?" value={txt} onChange={e => setTxt(e.target.value)} /></label> <label className="fld" htmlFor="rv-f">Add a photo or video<input id="rv-f" ref={file} type="file" accept="image/*,video/*" style={{ height: 'auto', padding: '9px 12px' }} /></label><div className="row sp"><button type="button" className="btn q" onClick={() => showModal(null)}>Cancel</button><button className="btn" type="submit">Post review</button></div></form></>;
}

export function FeedbackDialog({ index }: { index: number }) {
  const { orders, markFeedback, showModal, toast } = useStore(), o = orders[index], p = pr(o.id);
  return <><h2>Leave feedback</h2><p className="mut">{p.t}, from {sp(p).n}</p><form className="col" style={{ marginTop: 16 }} onSubmit={e => { e.preventDefault(); markFeedback(index); showModal(null); toast('Feedback left. Thanks'); }}><div className="row">{['Positive', 'Neutral', 'Negative'].map((r, k) => <label className="chip" key={r}><input type="radio" name="fbr" value={r} defaultChecked={!k} />{r}</label>)}</div><label className="fld" htmlFor="fb-t">Comment<textarea id="fb-t" rows={3} placeholder="How did the order go?" /></label><div className="row sp"><button type="button" className="btn q" onClick={() => showModal(null)}>Cancel</button><button className="btn" type="submit">Leave feedback</button></div></form></>;
}
