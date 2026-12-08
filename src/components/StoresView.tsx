'use client';
import Link from 'next/link';
import { S, BUNDLES, live } from '@/lib/catalog';
import { BundleCard, StoreTile } from './blocks';
import { useStore } from './Store';

export function StoresView() {
  useStore();
  return (
    <div className="w"><div className="crumb"><Link href="/">Home</Link> / Stores</div><h1 style={{ fontSize: 26, marginBottom: 4 }}>Stores on Northlane</h1><p className="subc" style={{ marginBottom: 22 }}>Every seller is a verified Shopify store. {S.length} stores, {live().length} listings.</p>
      <div className="stg">{S.filter((s: any) => s.status === 'Active').sort((a: any, b: any) => (b.feat ? 1 : 0) - (a.feat ? 1 : 0)).map((s: any) => <StoreTile s={s} key={s.id} />)}</div></div>
  );
}

export function BundlesView() {
  useStore();
  return <div className="w"><div className="crumb"><Link href="/">Home</Link> / Bundles</div><h1 style={{ fontSize: 26, marginBottom: 4 }}>Kits from several stores</h1><p className="subc" style={{ marginBottom: 22 }}>Each kit combines items from different stores at one bundle price. Every store ships its own item.</p><div className="stg">{BUNDLES.map((b: any) => <BundleCard b={b} key={b.n} />)}</div></div>;
}
