import type { Metadata } from 'next';
import { CreatorsView } from '@/components/CreatorsView';

export const metadata: Metadata = { title: 'Creator program | Northlane', description: 'Earn a commission when you send buyers to Shopify stores on Northlane.' };
export default function CreatorsPage() { return <CreatorsView />; }
