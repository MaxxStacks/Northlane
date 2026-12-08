import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/server/auth';
import { STATUSES, configured, setLeadStatus } from '@/lib/server/leads';

export const runtime = 'nodejs';

/** Admin: change a lead's status. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return NextResponse.json({ ok: false }, { status: 401 });
  if (!configured()) return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  const id = +(await params).id, status = (await req.json().catch(() => ({})))?.status;
  if (!Number.isInteger(id) || !STATUSES.includes(status)) return NextResponse.json({ ok: false, error: 'Bad request' }, { status: 400 });
  try { return NextResponse.json({ ok: await setLeadStatus(id, status) }); }
  catch (e) { console.error('lead update failed', e); return NextResponse.json({ ok: false }, { status: 500 }); }
}
