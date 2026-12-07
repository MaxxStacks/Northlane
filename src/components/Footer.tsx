import Link from 'next/link';
import { accountHref, searchHref } from '@/lib/routes';

export function Footer() {
  return (
    <footer><div className="w">
      <div><Link className="logo" href="/" style={{ fontSize: 22, color: 'var(--ink)' }}>north<b>lane</b></Link><p style={{ marginTop: 10, maxWidth: '42ch' }}>The marketplace for Shopify stores. Prototype with sample sellers, listings, prices and feedback. Checkout, bids, offers and store import are simulated.</p><p className="sm mut" style={{ marginTop: 8 }}>Product photos: Magento sample data, OSL 3.0, used as stand-ins.</p></div>
      <div><h3>Buy</h3><Link href={searchHref({ deal: 1 })}>Daily deals</Link><Link href={searchHref({ tab: 'auc' })}>Auctions</Link><Link href="/live">Live</Link><Link href="/bundles">Bundles</Link><Link href="/stores">Stores</Link></div>
      <div><h3>Sell</h3><Link href="/sell">Import your store</Link><Link href="/seller">Seller hub</Link><Link href="/creators">Creator program</Link><Link href="/admin">Marketplace admin</Link></div>
      <div><h3>My Northlane</h3><Link href={accountHref('bids')}>Bids and offers</Link><Link href={accountHref('watch')}>Watchlist</Link><Link href={accountHref('buys')}>Purchases</Link></div>
      <div><h3>Help and support</h3><Link href="/help">Help centre</Link><Link href="/help/case">Open a case</Link><Link href="/help">Chat with Northlane support</Link><span style={{ display: 'block', marginTop: 6 }}>Money back if an item does not arrive or does not match its listing.</span></div>
    </div></footer>
  );
}
