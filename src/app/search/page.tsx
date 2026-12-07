import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SearchView } from '@/components/SearchView';

export const metadata: Metadata = { title: 'Search | Northlane' };
export default function SearchPage() { return <Suspense fallback={null}><SearchView /></Suspense>; }
