import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE, adminToken, basicPassword, same } from '@/lib/server/auth';

/**
 * Access control and indexing policy.
 *  - ADMIN_PASSWORD protects /admin, /seller and reading or editing leads. In production these are
 *    refused outright until it is set.
 *  - SITE_PASSWORD, when set, puts the whole site behind a password (the admin password also works).
 *  - Every response says "noindex" unless ALLOW_INDEXING=1, because the catalogue is sample data.
 * Both use HTTP Basic auth: the browser asks for a password; the username is ignored.
 */
const challenge = (realm: string) => new NextResponse('Password required.', { status: 401, headers: { 'WWW-Authenticate': `Basic realm="${realm}", charset="UTF-8"`, 'X-Robots-Tag': 'noindex, nofollow' } });

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl, admin = process.env.ADMIN_PASSWORD, site = process.env.SITE_PASSWORD, prod = process.env.NODE_ENV === 'production';
  const pw = basicPassword(req.headers.get('authorization'));
  const adminArea = pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/seller' || pathname.startsWith('/seller/') || (pathname.startsWith('/api/leads') && req.method !== 'POST');
  let setCookie = '';
  if (adminArea) {
    if (!admin) { if (prod) return new NextResponse('This area is disabled until ADMIN_PASSWORD is set.', { status: 503, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }); }
    else {
      const token = await adminToken(admin), cookie = req.cookies.get(ADMIN_COOKIE)?.value;
      if (!(cookie && same(cookie, token))) { if (!(pw && same(pw, admin))) return challenge('Northlane admin'); setCookie = token; }
    }
  } else if (site && !(pw && (same(pw, site) || (!!admin && same(pw, admin))))) return challenge('Northlane');
  const res = NextResponse.next();
  if (setCookie) res.cookies.set(ADMIN_COOKIE, setCookie, { httpOnly: true, sameSite: 'lax', secure: prod, path: '/', maxAge: 60 * 60 * 12 });
  if (process.env.ALLOW_INDEXING !== '1') res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}
// Skip build assets and the health check; images and videos stay behind the site password.
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|api/health).*)'] };
