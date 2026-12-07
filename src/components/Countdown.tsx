'use client';
import { useEffect, useState } from 'react';

function left(ms: number) {
  if (ms <= 0) return 'Ended';
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(s % 60).padStart(2, '0')}s`;
}
/** Time left. `raw` gives hh:mm:ss (deal timers); otherwise "2h 14m left" and turns urgent under an hour. Text is client-only so server and client never disagree. */
export function Countdown({ end, raw, className = '' }: { end: number; raw?: boolean; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (raw) {
    const s = now == null ? 0 : Math.max(0, Math.floor((end - now) / 1000));
    return <span className={className} data-end={end}>{now == null ? '' : [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(x => String(x).padStart(2, '0')).join(':')}</span>;
  }
  const ms = now == null ? 1e12 : end - now;
  return <span className={`tl${ms < 36e5 ? ' urg' : ''} ${className}`.trim()} data-end={end}>{now == null ? '' : left(ms) + (ms > 0 ? ' left' : '')}</span>;
}
