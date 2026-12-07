# Working rules for this repo

1. The goal is an identical recreation of `reference/prototype/index.html`: same pixels, same features. Never redesign.
2. `src/app/globals.css` is the prototype CSS verbatim. Add nothing to it unless the prototype had it.
3. Port a page by copying the prototype template's markup and class names into React, one to one. Prototype view functions are named `vHome`, `vSearch`, `vItem`, `vStore`, `vStores`, `vAccount`, `vCart`, `vSell`, `vHub`, `vAdmin`, `vHelp`, `vCaseNew`, `vLive`, `vBundles`, `vCreators`, `vPicks`.
4. After porting, add the page to `PAGES` in `scripts/visual-diff.mjs`, run `npm run build && npm run start`, then `npm run visual`. It must pass at both widths before the page is marked done in `docs/ROADMAP.md`.
5. Prototype hash routes map to paths: `#item-N` → `/item/N`, `#store-handle` → `/store/handle`, `#search` → `/search`, `#hub` → `/seller`, `#support-case` → `/help/case`; others keep their name. Build links with `src/lib/routes.ts`.
6. Data comes from `src/lib/catalog.ts` until the real data layer lands. Do not invent new sample data.
7. Time-based text (countdowns, ticker) renders on the client only.
8. Light theme only. Main colour `#275ddf`.
