import type { Metadata } from 'next';
import { StoresView } from '@/components/StoresView';

export const metadata: Metadata = { title: 'Stores | Northlane', description: 'Every seller on Northlane is a verified Shopify store.' };
export const dynamic = 'force-dynamic';
export default function StoresPage() { return <StoresView />; }
