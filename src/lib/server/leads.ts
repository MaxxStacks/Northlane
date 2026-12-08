import { Pool } from 'pg';

/** Seller leads in Postgres. Only the store address, where it was entered and a status are stored. */
export type Lead = { id: number; domain: string; source: string; status: string; created_at: string };
export const STATUSES = ['New', 'Contacted', 'Onboarded', 'Not a fit'];
export const SOURCES = ['Import page', 'Home page form'];

let pool: Pool | null = null, ready: Promise<void> | null = null;
export const configured = () => !!process.env.DATABASE_URL;
function db() {
  if (!pool) {
    const url = process.env.DATABASE_URL!;
    // Railway's private network needs no TLS; its public proxy and most hosted databases do.
    pool = new Pool({ connectionString: url, max: 5, ssl: /railway\.internal|localhost|127\.0\.0\.1/.test(url) || process.env.DATABASE_SSL === '0' ? undefined : { rejectUnauthorized: false } });
  }
  ready ??= pool.query(`create table if not exists leads (
    id serial primary key, domain text not null unique, source text not null,
    status text not null default 'New', created_at timestamptz not null default now())`).then(() => undefined).catch(e => { ready = null; throw e; });
  return { pool, ready };
}
/** Adds a lead. Returns true when it is new, false when the store was already captured. */
export async function addLead(domain: string, source: string) {
  const { pool, ready } = db(); await ready;
  const r = await pool.query('insert into leads (domain, source) values ($1, $2) on conflict (domain) do nothing returning id', [domain, source]);
  return r.rowCount === 1;
}
export async function listLeads(): Promise<Lead[]> {
  const { pool, ready } = db(); await ready;
  return (await pool.query('select id, domain, source, status, created_at from leads order by created_at desc limit 500')).rows;
}
export async function setLeadStatus(id: number, status: string) {
  const { pool, ready } = db(); await ready;
  return (await pool.query('update leads set status = $2 where id = $1', [id, status])).rowCount === 1;
}
