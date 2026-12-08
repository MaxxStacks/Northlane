import type { Metadata } from 'next';
import { HubView } from '@/components/HubView';

export const metadata: Metadata = { title: 'Seller hub | Northlane', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default function SellerPage() { return <HubView />; }
