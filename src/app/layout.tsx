import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/components/Store';
import { ChatProvider } from '@/components/Chat';
import { ClientOnly } from '@/components/ClientOnly';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = { title: 'Northlane Marketplace', description: 'The marketplace for Shopify stores.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <StoreProvider><ChatProvider><Header /><main id="app"><ClientOnly>{children}</ClientOnly></main><Footer /></ChatProvider></StoreProvider>
      </body>
    </html>
  );
}
