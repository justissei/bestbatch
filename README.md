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
