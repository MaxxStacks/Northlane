import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/server/auth';
import { SOURCES, addLead, configured, listLeads } from '@/lib/server/leads';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// At most 10 submissions an hour per address. In memory, so it resets on deploy; enough to blunt abuse of a one-field form.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), l = (hits.get(ip) || []).filter(t => now - t < 3600e3);
  l.push(now); hits.set(ip, l); if (hits.size > 5000) hits.clear();
  return l.length > 10;
}
async function notify(domain: string, source: string) {
  const url = process.env.LEAD_WEBHOOK_URL; if (!url) return;
  try { await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: `New Northlane seller lead: ${domain}.myshopify.com (${source})`, domain, source }), signal: AbortSignal.timeout(4000) }); } catch { /* a failed notification must not lose the lead */ }
}

/** Public: record a store address entered on the import page or the home page form. */
export async function POST(req: Request) {
  if (!configured()) return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0]!.trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'Too many requests' }, { status: 429 });
  let body: any; try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Bad request' }, { status: 400 }); }
  const domain = String(body?.domain || '').trim().toLowerCase().replace(/\.myshopify\.com$/, ''), source = SOURCES.includes(body?.source) ? body.source : 'Import page';
  if (!/^[a-z0-9][a-z0-9-]{1,59}$/.test(domain)) return NextResponse.json({ ok: false, error: 'Invalid store address' }, { status: 400 });
  try { const fresh = await addLead(domain, source); if (fresh) void notify(domain, source); return NextResponse.json({ ok: true, new: fresh }); }
  catch (e) { console.error('lead insert failed', e); return NextResponse.json({ ok: false, error: 'Could not save' }, { status: 500 }); }
}
/** Admin: list captured leads. */
export async function GET(req: Request) {
  if (!(await isAdmin(req))) return NextResponse.json({ ok: false }, { status: 401 });
  if (!configured()) return NextResponse.json({ ok: true, configured: false, leads: [] });
  try { return NextResponse.json({ ok: true, configured: true, leads: await listLeads() }); }
  catch (e) { console.error('lead list failed', e); return NextResponse.json({ ok: false, error: 'Database unavailable' }, { status: 500 }); }
}
