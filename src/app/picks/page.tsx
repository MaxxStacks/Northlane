import type { Metadata } from 'next';
import { PicksView } from '@/components/CreatorsView';

export const metadata: Metadata = { title: 'Creator picks | Northlane' };
export default function PicksPage() { return <PicksView />; }
