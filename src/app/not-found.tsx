import Link from 'next/link';

export default function NotFound() {
  return <div className="w sec"><div className="empty"><b style={{ color: 'var(--ink)' }}>That page does not exist.</b><br /><Link className="a" href="/">Back to home</Link> or <Link className="a" href="/search">browse all listings</Link>.</div></div>;
}
