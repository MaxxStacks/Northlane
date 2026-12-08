# Decisions

## Made
- **Stack:** Next.js 15 (App Router), React 19, TypeScript. Server-rendered pages so listings, stores and help articles are crawlable, which the SEO / AEO / schema plan depends on.
- **CSS:** the prototype stylesheet, verbatim, as one global file. No Tailwind or component library: either would make pixel parity harder.
- **Parity check:** automated screenshot diff against the frozen prototype (`npm run visual`), 0.5% threshold, 1440 px and 390 px.
- **Routes:** real paths instead of hash routes (`/item/12`, `/store/meridian-time`).
- **Hosting:** Railway (app + Postgres). Nothing in the code is Railway-specific beyond `railway.json`.
- **Leads:** stored in Postgres (`leads` table: store address, source, status, time). Optional webhook notification.
- **Indexing:** off (`noindex` header and robots.txt) until `ALLOW_INDEXING=1`.

## Known issues in the sample-data phase
- Sample data lives in memory in the browser. Seller, admin and buyer changes are lost on reload.
- Access control is two shared passwords (`ADMIN_PASSWORD`, `SITE_PASSWORD`) through HTTP Basic auth. Real accounts replace this in the data-layer phase.
- Page content renders in the browser only (`ClientOnly` in the layout) so sample clocks cannot go stale on a long-running server. Remove it when pages read real data; server rendering is needed for the SEO work.
- The lead rate limit is per server process and trusts the first `X-Forwarded-For` value. Good enough for a one-field form; revisit with real traffic.
- Deliberate differences from the prototype: the page behind the order confirmation shows the emptied cart; the seller hub tab strip keeps its scroll position.

## Open (owner: Jonathan)
- **Checkout model.** Hand off to each seller's Shopify checkout (recommended for launch: keeps Shop Pay and each store's pay-later options, and matches Shopify's sales-channel rules) or one Northlane checkout across stores (later).
- **Name.** "Northlane" is a working name.
- **Fee schedule.** Rates in `M` (catalog) are sample values.
- **Auth provider and the catalogue database schema** (Postgres on Railway is in place for leads).

## Order of work
1. Port every page to parity (done; sample data).
2. Data layer: database, accounts, sessions; replace `catalog.impl.ts`.
3. Shopify sales-channel app: store import, product / stock / order sync.
4. Checkout and payouts, per the checkout decision.
5. Messaging with email forwarding, support cases, reviews and video uploads.
6. Live selling (real streaming), ads, creator program payouts.
7. Structured data, sitemaps, AI-search surfaces, lead capture.
