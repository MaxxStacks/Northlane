import type { Metadata } from 'next';
import Link from 'next/link';
import { BUNDLES } from '@/lib/catalog';
import { BundleCard } from '@/components/blocks';

export const metadata: Metadata = { title: 'Bundles | Northlane', description: 'Kits that combine items from several Shopify stores at one bundle price.' };
export default function BundlesPage() {
  return <div className="w"><div className="crumb"><Link href="/">Home</Link> / Bundles</div><h1 style={{ fontSize: 26, marginBottom: 4 }}>Kits from several stores</h1><p className="subc" style={{ marginBottom: 22 }}>Each kit combines items from different stores at one bundle price. Every store ships its own item.</p><div className="stg">{BUNDLES.map((b: any) => <BundleCard b={b} key={b.n} />)}</div></div>;
}
