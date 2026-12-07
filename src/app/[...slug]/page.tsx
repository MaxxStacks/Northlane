import Link from 'next/link';

/** Placeholder for every route that has not been ported from the prototype yet. See docs/ROADMAP.md. */
export default async function NotPorted({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  return (
    <div className="w sec"><div className="empty"><b style={{ color: 'var(--ink)' }}>/{slug.join('/')} is not ported yet.</b><br />This page exists in the prototype and is queued in docs/ROADMAP.md. <Link className="a" href="/">Back to home</Link></div></div>
  );
}
