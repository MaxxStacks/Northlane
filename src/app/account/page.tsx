import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AccountView } from '@/components/AccountView';

export const metadata: Metadata = { title: 'My Northlane', robots: { index: false } };
export default function AccountPage() { return <Suspense fallback={null}><AccountView /></Suspense>; }
