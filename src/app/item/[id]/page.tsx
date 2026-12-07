import type { Metadata } from 'next';
import { pr, sp } from '@/lib/catalog';
import { ItemView } from '@/components/ItemView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = pr(+(await params).id);
  return p ? { title: `${p.t} | ${sp(p).n} | Northlane`, description: `${p.t} from ${sp(p).n}. ${p.cond}.` } : { title: 'Listing not found | Northlane' };
}
export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ItemView id={+id} key={id} />;
}
