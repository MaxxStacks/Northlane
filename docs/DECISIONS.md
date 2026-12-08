# Decisions

## Made
- **Stack:** Next.js 15 (App Router), React 19, TypeScript. Server-rendered pages so listings, stores and help articles are crawlable, which the SEO / AEO / schema plan depends on.
- **CSS:** the prototype stylesheet, verbatim, as one global file. No Tailwind or component library: either would make pixel parity harder.
- **Parity check:** automated screenshot diff against the frozen prototype (`npm run visual`), 0.5% threshold, 1440 px and 390 px.
- **Routes:** real paths instead of hash routes (`/item/12`, `/store/meridian-time`).
- **Hosting:** not chosen. Nothing in the code is tied to a host.

## Known issues in the sample-data phase
- Sample data lives in memory in the browser. Seller, admin and buyer changes are lost on reload.
- Auction clocks in the sample data start when the server process starts and again when the browser loads, so a long-running server can render a slightly stale first paint before the browser corrects it. Goes away with the data layer.
- `/admin` and `/seller` have no sign-in. They must be gated before any public deployment.
- Deliberate differences from the prototype: the page behind the order confirmation shows the emptied cart; the seller hub tab strip keeps its scroll position.

## Open (owner: Jonathan)
- **Checkout model.** Hand off to each seller's Shopify checkout (recommended for launch: keeps Shop Pay and each store's pay-later options, and matches Shopify's sales-channel rules) or one Northlane checkout across stores (later).
- **Name.** "Northlane" is a working name.
- **Fee schedule.** Rates in `M` (catalog) are sample values.
- **Database, auth, hosting.**

## Order of work
1. Port every page to parity (done; sample data).
2. Data layer: database, accounts, sessions; replace `catalog.impl.ts`.
3. Shopify sales-channel app: store import, product / stock / order sync.
4. Checkout and payouts, per the checkout decision.
5. Messaging with email forwarding, support cases, reviews and video uploads.
6. Live selling (real streaming), ads, creator program payouts.
7. Structured data, sitemaps, AI-search surfaces, lead capture.
