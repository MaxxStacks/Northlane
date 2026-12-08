import type { Metadata } from 'next';
import { BundlesView } from '@/components/StoresView';

export const metadata: Metadata = { title: 'Bundles | Northlane', description: 'Kits that combine items from several Shopify stores at one bundle price.' };
export default function BundlesPage() { return <BundlesView />; }
