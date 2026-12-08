import type { Metadata } from 'next';
import { AdminView } from '@/components/AdminView';

export const metadata: Metadata = { title: 'Marketplace admin | Northlane', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default function AdminPage() { return <AdminView />; }
