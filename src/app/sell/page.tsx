import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SellView } from '@/components/SellView';

export const metadata: Metadata = { title: 'Import your Shopify store | Northlane', description: 'Connect your Shopify store, choose what to list and get your own seller page on Northlane.' };
export default function SellPage() { return <Suspense fallback={null}><SellView /></Suspense>; }
