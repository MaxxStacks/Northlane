import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';
/** Search engines are kept out until ALLOW_INDEXING=1: the catalogue is sample data. */
export default function robots(): MetadataRoute.Robots {
  return process.env.ALLOW_INDEXING === '1' ? { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/seller', '/account', '/cart', '/api/'] }] } : { rules: [{ userAgent: '*', disallow: '/' }] };
}
