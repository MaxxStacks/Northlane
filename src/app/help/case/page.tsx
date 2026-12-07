import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CaseNewView } from '@/components/HelpView';

export const metadata: Metadata = { title: 'Open a case | Northlane', robots: { index: false } };
export default function CasePage() { return <Suspense fallback={null}><CaseNewView /></Suspense>; }
