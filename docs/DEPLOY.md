# Deploying to Railway

What goes live is the full marketplace experience on **sample data**, locked behind passwords, with **real seller-lead capture**. It is a demo to show stores, not a working store network: see "What is not real yet" below.

## Steps

1. **New project.** In Railway: New Project → Deploy from GitHub repo → `MaxxStacks/Northlane`. Railway detects Next.js, runs `npm run build`, then `npm start`. `railway.json` sets the health check (`/api/health`) and restart policy.
2. **Add a database.** In the same project: New → Database → PostgreSQL.
3. **Set variables** on the Northlane service (Variables tab):

   | Variable | Value | Needed |
   |---|---|---|
   | `ADMIN_PASSWORD` | A long password only you know | Yes. Until it is set, `/admin` and `/seller` return 503 |
   | `SITE_PASSWORD` | A password you give to stores you invite | Recommended. Leave unset to make the storefront open to anyone with the link |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (reference to the database service) | Yes, for leads to be saved |
   | `LEAD_WEBHOOK_URL` | A Slack-style incoming webhook URL | Optional. Gets a message for each new lead |
   | `ALLOW_INDEXING` | leave unset | Do not set while the catalogue is sample data |

4. **Get a URL.** Service → Settings → Networking → Generate Domain (or add your own domain).
5. **Check it.** Open the URL, enter the site password, then:
   - Go to `/sell`, type a test store address, press Connect store.
   - Go to `/admin` (it asks again: use the admin password), open the **Seller leads** tab. The test address should be listed.

The `leads` table is created automatically on first use. No migration step.

## How the passwords work

The browser shows its own password prompt (HTTP Basic auth). The username is ignored; only the password is checked. The admin password also opens the rest of the site. Admin access lasts 12 hours per browser.

## What was tested before this was written

Against a production build with both passwords set and a local Postgres 16: pages and images refuse access without the site password; the site password does not open `/admin`, `/seller` or the leads list; leads are saved once per store address, validated, rate-limited to 10 an hour per address, and status changes persist; the webhook receives new leads; every page still matches the prototype pixel for pixel. The deploy itself has not been run on Railway from here.

## What is not real yet

- Stores, listings, prices, reviews, orders and fees are sample data. Each visitor gets a fresh copy in their browser; a reload resets it.
- "Import your store" is simulated. Only the store address is saved, as a lead. No Shopify connection is made.
- Checkout is simulated. Nothing is charged.
- Seller messages are not emailed. Live shows play a video file. Creator links are not tracked.
- There are no user accounts. The two passwords are the only access control.
- Pages render in the browser after load, so search engines would see little. Server rendering returns with the real data layer.

## Before making it public

Do not remove `SITE_PASSWORD` and set `ALLOW_INDEXING=1` until the catalogue is real: the site would otherwise present invented stores and reviews to the public and to search engines.
