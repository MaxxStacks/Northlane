/** Every internal link goes through here so URL shapes stay in one place (they matter for SEO later). */
export const itemHref = (id: number | string) => `/item/${id}`;
export const storeHref = (handle: string) => `/store/${handle}`;
export const searchHref = (q: Record<string, string | number | undefined> = {}) => {
  const p = new URLSearchParams();
  Object.entries(q).forEach(([k, v]) => { if (v !== undefined && v !== '') p.set(k, String(v)); });
  const s = p.toString();
  return s ? `/search?${s}` : '/search';
};
export const accountHref = (tab = 'sum') => `/account?tab=${tab}`;
