import type { Metadata } from 'next';
import { CartView } from '@/components/CartView';

export const metadata: Metadata = { title: 'Shopping cart | Northlane' };
export default function CartPage() { return <CartView />; }
