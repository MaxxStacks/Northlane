'use client';
import { BUNDLES, pr } from '@/lib/catalog';
import { useStore } from './Store';
import { Heart, ChevL, ChevR } from './icons';

export function WatchButton({ id }: { id: number }) {
  const { watch, toggleWatch } = useStore();
  const on = watch.has(id);
  return <button className={`hb ${on ? 'on' : ''}`} onClick={() => toggleWatch(id)} aria-label={`${on ? 'Remove from' : 'Add to'} watchlist`}><Heart /></button>;
}
export function SaveSellerButton({ id }: { id: number }) {
  const { follow, toggleFollow } = useStore();
  const on = follow.has(id);
  return <button className={`btn sml ${on ? 'q' : 's'}`} onClick={() => toggleFollow(id)}>{on ? 'Saved' : 'Save seller'}</button>;
}
export function RailArrows({ id }: { id: string }) {
  const go = (d: number) => { const r = document.getElementById(id); if (r) r.scrollBy({ left: d * r.clientWidth * 0.8, behavior: 'smooth' }); };
  return <><button className="arr" onClick={() => go(-1)} aria-label="Scroll back"><ChevL /></button><button className="arr" onClick={() => go(1)} aria-label="Scroll forward"><ChevR /></button></>;
}
export function ToastButton({ className, message, children }: { className: string; message: string; children: React.ReactNode }) {
  const { toast } = useStore();
  return <button className={className} onClick={() => toast(message)}>{children}</button>;
}

/** Adds every item of a multi-store kit at the bundle price. */
export function AddBundleButton({ index }: { index: number }) {
  const { addOffer, toast } = useStore();
  return <button className="btn sml" onClick={() => { const b = BUNDLES[index]; b.ids.forEach((id: number) => { const p = pr(id); addOffer(id, p.s, +(p.price * (1 - b.off / 100)).toFixed(2), `${b.n} bundle price`); }); toast(`${b.n} added to cart`); }}>Add kit to cart</button>;
}
