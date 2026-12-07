import type { Metadata } from 'next';
import Link from 'next/link';
import { S, live } from '@/lib/catalog';
import { StoreTile } from '@/components/blocks';

export const metadata: Metadata = { title: 'Stores | Northlane', description: 'Every seller on Northlane is a verified Shopify store.' };
export const dynamic = 'force-dynamic';

export default function StoresPage() {
  return (
    <div className="w"><div className="crumb"><Link href="/">Home</Link> / Stores</div><h1 style={{ fontSize: 26, marginBottom: 4 }}>Stores on Northlane</h1><p className="subc" style={{ marginBottom: 22 }}>Every seller is a verified Shopify store. {S.length} stores, {live().length} listings.</p>
      <div className="stg">{S.filter((s: any) => s.status === 'Active').sort((a: any, b: any) => (b.feat ? 1 : 0) - (a.feat ? 1 : 0)).map((s: any) => <StoreTile s={s} key={s.id} />)}</div></div>
  );
}
