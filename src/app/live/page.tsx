import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LiveView } from '@/components/LiveView';

export const metadata: Metadata = { title: 'Live shopping | Northlane', description: 'Watch Shopify stores present products live and buy at the show price.' };
export const dynamic = 'force-dynamic';
export default function LivePage() { return <Suspense fallback={null}><LiveView /></Suspense>; }
