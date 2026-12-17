# Best Batch website

Next.js 16 (App Router) + Payload CMS 3 in one app, Postgres on Supabase (schema `bestbatch`).
Design and scope: `docs/superpowers/specs/`. Build plan: `docs/superpowers/plans/`. Visual direction: `DESIGN.md`.

## Run

```bash
cp .env.example .env   # fill in values (see comments inside)
npm install
npm run dev            # site: http://localhost:3000/id · admin: /admin
npm run seed           # sample content (idempotent)
npm test               # unit + integration (uses schema bestbatch_test)
```

## Layout

```
src/
  app/(site)/[locale]/   public pages, /id and /en
  app/(payload)/         Payload admin + REST API (+ our route handlers under api/)
  collections/ globals/  Payload content model
  access/                role rules (admin, staff, customer)
  components/            UI by feature (site, shop, checkout, ...)
  lib/                   i18n, pricing, stock, shipping, payments, ...
  dictionaries/          UI strings id/en
  proxy.ts               redirects / to /id or /en
tests/unit  tests/int    vitest
```

## Payments and shipping

- **Midtrans** (Snap). With `PAYMENT_DEMO=true`, `MIDTRANS_SERVER_KEY` empty and `MIDTRANS_IS_PRODUCTION` not `true`, checkout runs a **DEMO payment** (explicit opt-in; a missing key alone never enables it): the order page shows a labelled DEMO box with "simulate paid / simulate expired". Those buttons replay the same signed notification Midtrans sends, through the same code (`src/lib/orders.ts`). Once a Midtrans key is set, DEMO mode is off even if the flag stays; set the Midtrans notification URL to `<site>/api/midtrans/notification`.
- An order is `paid` only after a notification whose signature verifies and whose status is re-fetched from Midtrans.
- **Biteship** live rates by postal code and weight. If Biteship fails, branch pickup still works.

## Deploy (Vercel)

Env vars: everything in `.env.example`. Notes:

- `DATABASE_URL`: use the Supabase **transaction pooler** (port 6543) on Vercel; keep `DATABASE_POOL_MAX` at 3 or lower.
- `NEXT_PUBLIC_SITE_URL`: the deployed URL (used for canonical links, sitemap and email links).
- Uploads: set the `S3_*` vars (Supabase Storage S3 keys). Without them uploads go to local disk, which Vercel does not keep.
- Pages are static and refresh on every CMS save (and at most every 5 minutes).

## Demo checklist

1. `/admin`: create the first admin user (or set `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` and run `npm run seed`).
2. Switch ID / EN in the header on any page.
3. Shop: pick a bean, a size and a grind, add to cart, open the cart drawer, change qty.
4. Checkout, delivery: postal code (e.g. 40115) shows live courier rates. Pay, then "Simulasikan bayar berhasil" on the order page. The order turns **Dibayar** and appears in admin.
5. Checkout, pickup: choose a branch, shipping is free.
6. Account: register, verify (needs `RESEND_API_KEY`; Resend's test sender only delivers to the Resend account owner's own email, or tick *verified* in admin), log in, add an address, see order history. Stamp card shows "Segera Hadir".
7. Kerja Sama: send the form; it lands in admin under Inquiries.
8. Admin: edit a menu item or a branch; the site shows it after reload.

### Still placeholder (owner to supply)

- Photos and logo (pages show labelled "Foto menyusul" boxes; favicon and wordmark are text).
- Branch WhatsApp numbers (seeded as `6280000000000`) and Google Maps embed links.
- Policy pages (Syarat, Refund, Privasi) are drafts marked "[DRAF, perlu ditinjau pemilik]".
- Midtrans keys, Resend key and sending domain, Supabase Storage S3 keys, `BITESHIP_ORIGIN_POSTAL_CODE` (defaults to Sunter 14350).
