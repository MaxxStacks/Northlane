# Northlane

The marketplace for Shopify stores. This repo is the production rebuild of the clickable prototype, recreated pixel for pixel.

## Run it

```
npm install
npm run dev          # http://localhost:3000
npm run build && npm run start
```

## How pixel parity is kept

- `reference/prototype/index.html` is the prototype, frozen. It is the source of truth for design and behaviour.
- `src/app/globals.css` is the prototype's stylesheet, unchanged. Do not restyle; port markup so the same classes apply.
- `node scripts/flow-seller-hub.mjs` and `node scripts/flow-admin.mjs` (app running, `BASE` set) run the same actions in both versions and compare each resulting screen.
- `npm run visual` (app running) screenshots each ported page in the prototype and in the app at 1440 px and 390 px, and fails above 0.5% differing pixels. Output goes to `.visual/`.

A page counts as ported only when it passes `npm run visual`. Status of every page and feature: `docs/ROADMAP.md`. Decisions and open questions: `docs/DECISIONS.md`.

## Layout

```
src/app            routes (App Router)
src/components     markup ported from the prototype's templates
src/lib            catalog (sample data + helpers from the prototype), routes
public/img, vid    stand-in product photos (Magento sample data, OSL 3.0) and sample clips
reference/         the prototype
scripts/           visual-diff.mjs
```

## Deploying

See `docs/DEPLOY.md`. Environment variables are listed in `.env.example`. In production `/admin` and `/seller` stay disabled until `ADMIN_PASSWORD` is set.

The check scripts sign in when you pass `PASSWORD=<admin password>`.

The catalogue is still sample data. The only real data path is seller-lead capture (`/api/leads`, Postgres). No Shopify, payment or email connection exists yet.
