import type { Metadata } from 'next';
import { HelpView } from '@/components/HelpView';

export const metadata: Metadata = { title: 'Help and support | Northlane', description: 'Orders, returns, payments, bidding and buyer protection on Northlane.' };
export default function HelpPage() { return <HelpView />; }
