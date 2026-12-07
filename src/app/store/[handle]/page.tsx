import type { Metadata } from 'next';
import { S } from '@/lib/catalog';
import { StoreView } from '@/components/StoreView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  const s = S.find((x: any) => x.h === handle);
  return s ? { title: `${s.n} | Northlane`, description: s.tag } : { title: 'Store not found | Northlane' };
}
export default async function StorePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  return <StoreView handle={handle} key={handle} />;
}
