# Port status

Done = passes `npm run visual` at 1440 px and 390 px. Everything runs on sample data until the data layer phase.

## Pages

| Prototype route | Path | Status |
|---|---|---|
| Shell: top bar, ticker, ship-to, header, search with suggestions, category menu, sidebar menu, footer | all | Done |
| `home` | `/` | Done (0.002% / 0.001%) |
| `search` (category and subcategory, price, condition, ships-to, shipping included, deals and seller filters; auction / buy now / offers tabs; six sorts; list and gallery; sponsored label; save search) | `/search` | Done (0.013%; eleven filter, nav and menu states also compared side by side) |
| `item-N` (gallery, video, specs, identifiers, pay-later, shipping to US/CA, bids, reviews, Q&A, price history, upsell, coupon, live banner, seller fee panel, compare, other sellers) | `/item/N` | Done (0.005–0.007% on four listings). Make offer (accept / counter / decline) and write a review with photo or video are done. Simplified: bidding does not simulate rival bidders |
| `store-handle` (seller page: announcement bar, ticker, banner, featured listing, coupons, promotions, volume pricing, live offer, shop / sale / about / feedback tabs, store search and sort) | `/store/handle` | Done (0.001–0.006% on three stores; tabs and search also compared) |
| `stores` | `/stores` | Done (0.002–0.003%) |
| `account` (summary, bids and offers, second-chance offers, watchlist, purchases with feedback, saved searches, saved sellers, messages, lists and alerts, Plus and credit, cases) | `/account` | Done (all ten tabs and ten follow-up states compared side by side, 0.000–0.008%). |
| `cart` (grouped by seller, shipping note per seller, volume pricing, coupon, store upsell, move to watchlist, three-step checkout with delivery choice, pay-later options and Northlane credit) | `/cart` | Done (seven cart and checkout states compared side by side, 0.000–0.003%). Checkout is simulated: nothing is charged. One deliberate difference: after an order the page behind the confirmation shows the emptied cart, where the prototype left the old cart visible |
| `sell` (connect store, simulated authorization, import progress, review listings with audit scores, publish, go live; lead captured for each store address, including from the home page form) | `/sell` | Done (eight steps compared side by side, 0.000–0.008%). Simulated: no Shopify connection; an imported store exists only until reload |
| `hub` (seller hub, 14 tabs: overview, listing audit with fixes, listings, orders, messages and email forwarding, features and shipping, promotions and coupons, live selling, insights, storefront with ticker / upsell / promotions, plan and fees, fee calculator, reviews and questions, Shopify sync) | `/seller` | Done (all tabs plus 27 action states compared side by side; `scripts/flow-seller-hub.mjs`). Edits change sample data in memory only. One deliberate difference: the tab strip keeps its scroll position so the active tab stays visible, where the prototype jumped back to the start |
| `admin` (stores, listings, fees and plans, monetization, cases, creators, reports) | `/admin` | Not started |
| `help`, `support-case`, support chat (article search and topics, who-to-contact panel, Northlane support chat, four-step case form) | `/help`, `/help/case` | Done (0.000%; seven search, chat and case states compared side by side) |
| `live` (live room with video, viewer count, pinned product at the show price, flash deal, live chat, recently-live banner and shelf, coming-up shelf, add or buy at the show price, upcoming shows with reminders) | `/live` | Done (0.001–0.006%; flows compared side by side). Simulated: the stream is a video file and the audience and chat are scripted |
| `bundles` | `/bundles` | Done (0.002%) |
| `creators`, `picks` (program terms, join, dashboard with clicks, sales and earnings, highest-paying listings, links, picks page, creator video on a listing, creator link button on listings) | `/creators`, `/picks` | Done (0.000–0.004%). Simulated: links are display-only and nothing is tracked or paid |

Unported paths render a "not ported yet" notice.

## Shared behaviour

| Behaviour | Status |
|---|---|
| Watch / unwatch, save seller, toasts | Done (in memory) |
| Banner rotation, rails, countdowns, activity ticker | Done |
| Ship-to country changes shipping text and prices | Wired on the product page and search; listing tiles in rails still show US |
| Bids | Done on the product page (in memory) |
| Cart, coupons, credit, orders | Done (in memory) |
| Offers, lists, alerts, Plus membership, cases, feedback | Done (in memory) |
| Docked seller conversation (store-labelled, "sent to the store's inbox and email" note, quick questions) | Done; replies simulated, nothing is emailed yet |
| Support chat | Done; answers are scripted, as in the prototype |
| Saved searches | Done: save, run, remove (in memory) |
| Persistence across reloads | Data layer phase |

## Known gaps carried from the prototype
- Restock alerts never fire. Authenticity is a badge only. Review publish-back to Shopify is a switch only. Creator links are display only. Prices are USD only.
- Live selling plays a video file; no real stream.
- No Shopify, payment or email connection.
