'use client';
import { useEffect, useState, type ReactNode } from 'react';

/**
 * Renders page content in the browser only. The sample catalogue's clocks (auction ends, deal timers)
 * start when it loads, so a long-running server would otherwise send stale first paint that the browser
 * then has to correct. Remove once pages read from the real data layer and can be server-rendered.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(true), []);
  return on ? <>{children}</> : null;
}
