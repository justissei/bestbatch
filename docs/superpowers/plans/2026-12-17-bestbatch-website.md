# Best Batch Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the bilingual Best Batch website (8 brand pages, journal, shop with Midtrans + Biteship checkout, optional customer accounts) on Next.js + Payload CMS, ready for the 18 Dec 2026 demo on Vercel.

**Architecture:** One Next.js App Router app with Payload CMS 3 mounted inside it (`/admin`, REST/local API) over Postgres. Public pages live under `src/app/(site)/[locale]/…` and read content through Payload's local API in server components. Money, stock, shipping and payment logic live in small pure-ish modules under `src/lib/` that are unit/integration tested; route handlers are thin.

**Tech Stack:** Node 26, Next.js 16.5, React 19, Payload 3.97 (`@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`, `@payloadcms/storage-vercel-blob`, `@payloadcms/email-resend`, `@payloadcms/plugin-seo`), `midtrans-client` 1.4, Biteship REST API (plain `fetch`), Vitest 5, plain CSS (CSS Modules + global tokens; no Tailwind).

**Spec:** `docs/superpowers/specs/2026-12-17-bestbatch-website-design.md`

## Global Constraints

- Locales: `id` (default) and `en`; every URL is prefixed `/id/…` or `/en/…`; `/` redirects to `/id`. All visitor-facing CMS text fields are `localized: true` with Payload `localization.fallback: true` (EN falls back to ID).
- Visual tokens copied verbatim from spec §5: ink `#232322`, paper `#f6f5f2`, paper-2 `#efeeea`, greys `#3a3a38 #8b8c8e #a9aaab #d8d6d0 #e4e2dc #ecece8`, line `rgba(35,35,34,.14)`, white; fonts Oswald (headings, uppercase) / Inter (body) / JetBrains Mono (labels, buttons, nav) via `next/font/google`; easing `cubic-bezier(.22,.68,.35,1)`; batch stamp = mono label, 1px ink border, `rotate(-1.1deg)`. Honour `prefers-reduced-motion`. No accent colour.
- Wordmark "BEST \ BATCH"; tagline "Uncommonly Made ◆ Uncommon Goods". Exactly 3 branches: Aloha PIK 2, Golf Island PIK 2, Sunter.
- Visual reference: `_example/bestbatch.html` (open it; reuse its layout ideas, not its "five venues" copy). Branch data + brand copy source: `_example/best-batchers.zip` → `src/data/branches.ts`, `src/data/products.ts`, `src/i18n/*.json`. Copy data, never code.
- Money: integer IDR (no decimals) everywhere; display with `Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0})`.
- Prices, totals, shipping and stock are always computed server-side; client-sent amounts are ignored.
- An order becomes `paid` only from a Midtrans notification whose signature verifies AND whose status is re-fetched from Midtrans.
- Secrets only via env (`.env.example` is the list); never commit `.env`.
- Portability: no Vercel-only runtime APIs besides the swappable Blob storage adapter; app must run with `next start` + any Postgres.
- Grind options (barista language, admin-editable, seeded in this order): Whole Bean — "Tidak digiling / Not ground"; Espresso — fine; Moka Pot — fine-medium; Pour Over / V60 — medium-fine; AeroPress — medium; French Press — coarse; Cold Brew — extra coarse.
- Loyalty stamp card: visible, labelled "Segera Hadir / Coming Soon", not interactive anywhere.
- Next 16 uses `src/proxy.ts` (not `middleware.ts`) for request interception.
- Custom route handlers live in `src/app/(payload)/api/<name>/route.ts`, beside Payload's `[...slug]` catch-all; static segments win, so names must not equal a collection slug.

## Review Focus

1. Two customers checking out the last unit at once → exactly one order holds the stock; the other gets `OUT_OF_STOCK` (test in Task 7).
2. Midtrans notifications arriving twice, or `settlement` arriving after the order already `expired` → no double effects; late settlement marks the order `paid` with `needsReview: true` and re-holds stock if possible (tests in Task 9).
3. Tampered cart: qty 0, negative, non-integer, > 99, unknown product/variant, inactive product → rejected with a typed error, never a 500 (test in Task 7).
4. Missing English translation for a product/branch → page renders the Indonesian text instead of blank (test in Task 2).
5. Biteship down or postal code invalid → checkout still offers the three "Ambil di Cabang" options and shows a readable message (test in Task 8).

---

### Task 1: Scaffold app, design tokens, site shell, i18n routing

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `src/payload.config.ts`, `src/app/(payload)/**` (from Payload blank template), `src/app/(site)/[locale]/layout.tsx`, `src/app/(site)/[locale]/page.tsx` (placeholder), `src/proxy.ts`, `src/lib/i18n.ts`, `src/dictionaries/id.json`, `src/dictionaries/en.json`, `src/styles/tokens.css`, `src/styles/globals.css`, `src/components/site/Header.tsx`, `Footer.tsx`, `LanguageSwitcher.tsx`, `Wordmark.tsx`, `Stamp.tsx`, `Button.tsx`, `vitest.config.mts`, `tests/unit/i18n.test.ts`, `README.md`
- Modify: `.env.example` (add `TEST_DATABASE_URL=`)

**Interfaces:**
- Produces: `locales = ['id','en'] as const`, `type Locale`, `defaultLocale: Locale = 'id'`, `isLocale(x: string): x is Locale`, `getDictionary(locale: Locale): Promise<Dict>` (Dict = shape of `id.json`), `localizedPath(locale: Locale, path: string): string` in `src/lib/i18n.ts`. Components `<Stamp>`, `<Button variant="solid"|"ghost" href?>`, `<Wordmark>`.

- [ ] **Step 1:** Scaffold with `npx create-payload-app@3.97.0 -t blank --db postgres` into a temp dir in the scratchpad, copy into the repo root (repo already has `docs/`, `.gitignore`, `.env.example`), pin `next@16.5.3`, `payload@3.97.0`, add `vitest@5`. Move the template's frontend route group to `src/app/(site)/`.
- [ ] **Step 2: Write the failing test** `tests/unit/i18n.test.ts`: `isLocale('id')===true`, `isLocale('fr')===false`; `localizedPath('en','/menu')==='/en/menu'`; `localizedPath('id','/')==='/id'`; keys of `getDictionary('en')` deep-equal keys of `getDictionary('id')` (dictionaries stay in sync).
- [ ] **Step 3:** Run `npx vitest run tests/unit/i18n.test.ts` → FAIL.
- [ ] **Step 4:** Implement `src/lib/i18n.ts` and both dictionaries (nav labels for all pages, footer, buttons, cart, checkout, account, form labels, "Segera Hadir"/"Coming Soon"). `src/proxy.ts` redirects any path without a locale prefix (excluding `/admin`, `/api`, `/_next`, static files) to `/id/...`, honouring `Accept-Language: en` → `/en`.
- [ ] **Step 5:** Run the test → PASS.
- [ ] **Step 6:** Build the shell: `tokens.css` (Global Constraints values as CSS vars), fonts via `next/font/google`, fixed header with nav (Home, Menu, Locations, Roastery, Pastry, Shop, Business, About, Contact), cart icon slot, account icon, language switcher that keeps the current path; mobile nav as a full-screen sheet; footer with branches, contact, socials, policy links. `<html lang={locale}>`.
- [ ] **Step 7:** Verify: `npm run dev`, open `/` → lands on `/id`; switcher goes to `/en`; `/admin` shows Payload's create-first-user screen. `npx tsc --noEmit` clean.
- [ ] **Step 8:** README: stack, `cp .env.example .env`, `npm run dev`, `npm run seed`, `npm test`, folder layout. Commit `feat: scaffold Next + Payload app with site shell and i18n`.

### Task 2: Content collections, roles and access rules

**Files:**
- Create: `src/collections/{Users,Media,Branches,MenuItems,Pastries,Articles,Pages,Inquiries}.ts`, `src/globals/{Site,HomePage,AboutPage}.ts`, `src/access/index.ts`, `src/fields/localizedText.ts` (optional helper), `tests/int/access-content.int.spec.ts`, `tests/int/helpers.ts`
- Modify: `src/payload.config.ts`

**Interfaces:**
- Produces in `src/access/index.ts`: `anyone`, `isAdmin`, `isAdminOrStaff`, `isAdminFieldLevel` (Payload `Access`/`FieldAccess` functions); `Users.role: 'admin'|'staff'`.
- `tests/int/helpers.ts`: `getTestPayload(): Promise<Payload>` (uses `TEST_DATABASE_URL`, `push: true`), `makeUser(payload, role)`, `resetDb(payload)`.
- Collections (slugs): `users`, `media`, `branches`, `menu-items`, `pastries`, `articles`, `pages`, `inquiries`. Globals: `site` (contact email/phone/WhatsApp, socials, `grindOptions: {value, label(loc), description(loc)}[]`, `shippingCouriers: string[]` e.g. `jne,sicepat,gosend`), `home-page`, `about-page`.
- Fields per spec §7. `branches`: `name, slug, address(loc), mapsEmbedUrl, mapsUrl, postalCode, hours: {label(loc), time}[], facilities(loc)[], note(loc), image, whatsapp, active`. `menu-items`: `name(loc), category: 'coffee'|'non-coffee'|'food', description(loc), price, image, branches (relationship hasMany), available`. `pastries`: `name(loc), description(loc), image, featured, seasonal, indicativePrice?`. `articles`: `title(loc), slug, excerpt(loc), body(loc richText), cover, publishedAt, _status` (drafts on). `pages`: `title(loc), slug ('terms'|'refund'|'privacy'), body(loc)`. `inquiries`: `type: 'wholesale'|'pastry-supply'|'corporate'|'collaboration'|'contact', businessName?, name, email, phone, message, status: 'new'|'in-progress'|'closed'`.

- [ ] **Step 1: Write the failing tests** `access-content.int.spec.ts`:
  - anonymous `find` on `branches`, `menu-items`, `pastries`, published `articles`, `pages` succeeds; anonymous `find` on `inquiries` and `users` throws Forbidden.
  - anonymous `create` on `inquiries` succeeds; anonymous `update` on `inquiries` throws.
  - staff can `update` `menu-items.available` and `articles`, and `inquiries.status`; staff `update` of `menu-items.price` leaves price unchanged (field-level) and staff `create` on `branches`/`users` throws.
  - admin can do all of the above.
  - draft article not returned to anonymous `find`.
  - Review Focus 4: branch created with only `locale:'id'` `note` → `find({locale:'en'})` returns the ID note.
- [ ] **Step 2:** Run `npx vitest run tests/int/access-content.int.spec.ts` → FAIL.
- [ ] **Step 3:** Implement collections, globals, access functions; register in config with `localization: { locales: ['id','en'], defaultLocale: 'id', fallback: true }`, `@payloadcms/storage-vercel-blob` for `media` (enabled only when `BLOB_READ_WRITE_TOKEN` is set, else local disk — keeps it portable), `@payloadcms/plugin-seo` on `articles`/`pages`, admin branding (logo = `<Wordmark>`), `@payloadcms/email-resend` adapter.
- [ ] **Step 4:** Run tests → PASS. `npm run generate:types` and commit `payload-types.ts`.
- [ ] **Step 5:** Commit `feat: content collections with role-based access`.

### Task 3: Shop collections and seed data

**Files:**
- Create: `src/collections/{Products,Customers,Orders}.ts`, `src/seed/index.ts`, `src/seed/data/*.ts`, `tests/int/access-shop.int.spec.ts`
- Modify: `src/payload.config.ts`, `package.json` (`"seed": "payload run src/seed/index.ts"`)

**Interfaces:**
- `products`: `type: 'beans'|'merch', name(loc), slug, description(loc), images (upload hasMany), featured, active, variants: { id (auto), label(loc) e.g. "250g", price, stock (int ≥0), weightGrams }[], origin?, process?, tastingNotes(loc)[]?, roastProfile?: 'light'|'medium'|'medium-dark'|'dark', lot?, roastDate?`.
- `customers` (auth, `verify: true`, `maxLoginAttempts: 5`, `lockTime: 600000`): `name, phone, addresses: {label, recipient, phone, line1, city, province, postalCode, isPrimary}[]`.
- `orders`: `number` (unique, `BB-YYMMDD-XXXX`), `accessToken` (hidden from API output), `customer?` (rel customers), `contact: {name,email,phone}`, `fulfilment: 'delivery'|'pickup'`, `pickupBranch?`, `address?` (same shape as customer address), `shipping: {courier, service, label, price, etd}?`, `items: {product (rel), variantId, name, variantLabel, grind?, unitPrice, qty, lineTotal}[]`, `subtotal, shippingCost, total`, `status: 'pending'|'paid'|'shipped'|'completed'|'expired'|'cancelled'|'refunded'`, `trackingNumber?`, `midtrans: {transactionId?, paymentType?, rawStatus?}`, `stockHeld: boolean`, `needsReview: boolean`, `source: 'web'` (default; ready for ESB/QR later).
- Seed produces: admin user from env `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` (add both to `.env.example`), 3 branches (data from old `branches.ts`; WhatsApp left as `62000000000` placeholder with a README note), ~12 menu items across categories/branches, 6 beans (with origins, process, notes, profiles; variants 250g/500g/1kg with weights), 4 merch, 6 pastries (2 seasonal), 3 articles, 3 policy page drafts (ID+EN), site global incl. grind options and couriers, home/about copy from `bestbatch.html` (minus "five venues"). Images: neutral placeholders generated as SVG in `public/placeholders/` and uploaded to media. Seed is idempotent (upsert by slug).

- [ ] **Step 1: Write the failing tests** `access-shop.int.spec.ts`: anonymous `find` products returns only `active:true`; anonymous `create`/`update` on products throws; staff `update` product price → unchanged; anonymous `find`/`findByID` on `orders` throws; customer A `find` orders returns only A's orders; customer A `findByID` of B's order throws; `accessToken` never present in REST/`find` output for non-admin; staff can update `orders.status` and `trackingNumber` but not `total`; customer can read/update only own `customers` doc.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement collections. **Step 4:** Run → PASS.
- [ ] **Step 5:** Write seed; run `npm run seed` twice against dev DB → second run creates no duplicates (`find` counts unchanged).
- [ ] **Step 6:** Commit `feat: shop collections, access rules, seed data`.

### Task 4: Brand & info pages

**Files:**
- Create under `src/app/(site)/[locale]/`: `page.tsx` (Home), `about/page.tsx`, `locations/page.tsx`, `locations/[slug]/page.tsx`, `menu/page.tsx`, `pastry/page.tsx`, `journal/page.tsx`, `journal/[slug]/page.tsx`, `contact/page.tsx` (info only; form arrives in Task 11), `[policy]/page.tsx` for `terms|refund|privacy`; components in `src/components/{home,branches,menu,pastry,journal}/`; `src/lib/whatsapp.ts`; `tests/unit/whatsapp.test.ts`

**Interfaces:**
- `waLink(phone: string, message: string): string` → `https://wa.me/<digits>?text=<encoded>`; strips non-digits, converts leading `0` to `62`.
- `pastryOrderMessage(locale, pastryName?)`, `reservationMessage(locale, branchName)` → prefilled text strings.
- Menu page reads `?branch=<slug>&category=<cat>` search params.

- [ ] **Step 1: Failing test** `whatsapp.test.ts`: `waLink('0812-3456 789','Halo kak')==='https://wa.me/628123456789?text=Halo%20kak'`; `waLink('+62 812','x')==='https://wa.me/62812?text=x'`; `reservationMessage('id','Sunter')` contains `Sunter`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Build pages per spec §6. Home sections in order: hero (wordmark + tagline + grain), featured beans & pastry, four business lines, three branches, story/philosophy, stamp-card teaser (Coming Soon stamp, non-interactive), CTA band (Shop / Locations / Partnerships). Locations detail: Maps iframe (`loading="lazy"`), hours, facilities, WhatsApp reservation button, that branch's available menu. Menu: category tabs + branch filter, availability chips per branch. Pastry: featured/seasonal/all grids, WhatsApp order button per item and a catering CTA. All images via `next/image` with `sizes`.
- [ ] **Step 6:** Verify in browser at 375px, 768px, 1440px for `/id` and `/en` of every page; no horizontal scroll; keyboard focus visible in header and mobile menu. Commit `feat: brand, locations, menu, pastry, journal pages`.

### Task 5: Roastery catalog, shop and cart

**Files:**
- Create: `src/app/(site)/[locale]/roastery/page.tsx`, `shop/page.tsx`, `shop/[slug]/page.tsx`, `src/components/shop/{ProductCard,VariantPicker,GrindPicker,AddToCart,CartDrawer,CartProvider}.tsx`, `src/lib/cart.ts`, `tests/unit/cart.test.ts`

**Interfaces:**
- `type CartLine = { productId: number; variantId: string; grind?: string; qty: number }`
- `cartReducer(lines: CartLine[], action: {type:'add', line: CartLine} | {type:'setQty', key: string, qty: number} | {type:'remove', key: string} | {type:'clear'}): CartLine[]`; `lineKey(l: CartLine): string` = `${productId}:${variantId}:${grind??''}`. Stored in `localStorage['bb-cart-v1']`.
- `useCart()` from `CartProvider`: `{ lines, add, setQty, remove, clear, count }`.

- [ ] **Step 1: Failing test** `cart.test.ts`: adding same product+variant+grind twice merges qty; same product with different grind makes two lines; `setQty` to 0 removes the line; qty capped at 99.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Roastery page: roastery story + beans grid showing origin, process, tasting notes, roast profile as stamps. Product page: gallery, variant picker (price updates), GrindPicker only for `beans` (labels + descriptions from `site.grindOptions`, default "Whole Bean"), qty, Add to Cart → opens drawer. Shop: all active products, filter beans/merch. Drawer shows names/prices fetched fresh from `/api/products` for display only.
- [ ] **Step 6:** Verify add/merge/remove in browser, reload keeps cart. Commit `feat: roastery catalog, shop and cart`.

### Task 6: Customer accounts

**Files:**
- Create: `src/app/(site)/[locale]/account/{page,login/page,register/page,forgot/page,reset/page,verify/page,addresses/page}.tsx`, `src/components/account/*`, `src/lib/auth.ts`

**Interfaces:**
- `getCurrentCustomer(): Promise<Customer | null>` (server; reads Payload auth cookie via `payload.auth({ headers })`).
- Forms call Payload REST: `POST /api/customers` (register), `/api/customers/login`, `/logout`, `/forgot-password`, `/reset-password`, `/verify/:token`.
- Customers' `auth.verify.generateEmailHTML` and `forgotPassword.generateEmailHTML` produce bilingual, on-brand emails linking to `/[locale]/account/verify?token=` and `/reset?token=`.

- [ ] **Step 1:** Implement pages in the site style: register (name, email, phone, password ≥ 8), login, forgot, reset, verify landing; account home = order history (links to order status pages) + primary address + stamp card block labelled Coming Soon (rendered as a static card with a disabled appearance and `aria-disabled="true"`, not a link/button); addresses CRUD.
- [ ] **Step 2:** Verify manually: register → verification email arrives (Resend test or console adapter when `RESEND_API_KEY` empty) → verify → login → logout; 6 wrong passwords → locked message; unverified login shows a readable message.
- [ ] **Step 3:** Commit `feat: customer accounts`.

### Task 7: Cart pricing and stock hold

**Files:**
- Create: `src/lib/pricing.ts`, `src/lib/stock.ts`, `src/lib/orderNumber.ts`, `tests/int/pricing.int.spec.ts`, `tests/int/stock.int.spec.ts`, `tests/unit/orderNumber.test.ts`

**Interfaces:**
- `class CartError extends Error { code: 'EMPTY'|'INVALID_QTY'|'NOT_FOUND'|'INACTIVE'|'OUT_OF_STOCK'|'INVALID_GRIND'; detail?: string }`
- `priceCart(payload: Payload, lines: CartLine[], locale: Locale): Promise<{ items: OrderItem[]; subtotal: number; weightGrams: number }>` — validates qty is an integer 1–99, product active, variant exists, grind ∈ `site.grindOptions` for beans (ignored for merch), stock ≥ qty; snapshots localized names.
- `holdStock(payload, items: OrderItem[], req?): Promise<void>` — per item, one atomic SQL `UPDATE products_variants SET stock = stock - $qty WHERE id = $variantId AND stock >= $qty` via `payload.db.drizzle` inside the request transaction; if any row count is 0 → throw `CartError('OUT_OF_STOCK')` and the transaction rolls back.
- `releaseStock(payload, items, req?): Promise<void>` — inverse increment.
- `newOrderNumber(date: Date, rand?: () => number): string` → `BB-YYMMDD-XXXX` (4 uppercase base-36 chars).

- [ ] **Step 1: Failing tests:** `orderNumber.test.ts`: `newOrderNumber(new Date('2026-12-18T10:00:00+07:00'), () => 0)` matches `/^BB-261218-0000$/` (date in Asia/Jakarta). `pricing.int.spec.ts`: correct subtotal and weight for 2 lines; Review Focus 3 — qty `0`, `-1`, `1.5`, `100`, unknown variant, inactive product, grind `"turkish"` each throw `CartError` with the matching code. `stock.int.spec.ts`: variant stock 1, two `holdStock` calls in parallel (`Promise.allSettled`) → exactly one fulfilled, one rejected `OUT_OF_STOCK`, final stock 0 (Review Focus 1); `releaseStock` restores it.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. **Step 5:** Commit `feat: server-side pricing and atomic stock hold`.

### Task 8: Shipping rates (Biteship + pickup)

**Files:**
- Create: `src/lib/shipping.ts`, `src/app/(payload)/api/shipping-rates/route.ts`, `tests/unit/shipping.test.ts`

**Interfaces:**
- `type ShippingOption = { id: string; kind: 'courier'|'pickup'; courier?: string; service?: string; label: string; price: number; etd?: string; branchSlug?: string }`
- `getShippingOptions(input: { destinationPostalCode?: string; weightGrams: number; itemsValue: number; locale: Locale }, deps?: { fetch?: typeof fetch; branches: Branch[]; couriers: string[] }): Promise<{ options: ShippingOption[]; courierError?: 'UNAVAILABLE'|'INVALID_POSTAL_CODE' }>` — always includes one pickup option per active branch (`id: 'pickup:<slug>'`, price 0); courier options from `POST https://api.biteship.com/v1/rates/couriers` with `origin_postal_code = BITESHIP_ORIGIN_POSTAL_CODE`, `couriers = couriers.join(',')`, items weight; `id: 'courier:<courier>:<service>'`. Timeout 8 s.
- `resolveShippingOption(id: string, input) : Promise<ShippingOption>` — re-fetches and finds by id (used at order creation; never trust client price).
- Route `POST /api/shipping-rates` body `{ lines: CartLine[], postalCode?: string, locale }` → runs `priceCart` then `getShippingOptions`.

- [ ] **Step 1: Failing tests** with a stubbed `fetch`: maps a Biteship sample response (two pricing entries) to two courier options with correct ids/prices plus 3 pickup options; postal code `"12"` → no fetch call, `courierError:'INVALID_POSTAL_CODE'`, 3 pickup options; fetch rejects/times out → `courierError:'UNAVAILABLE'`, 3 pickup options (Review Focus 5).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. **Step 5:** Commit `feat: Biteship shipping rates with branch pickup`.

### Task 9: Orders + Midtrans payment

**Files:**
- Create: `src/lib/midtrans.ts`, `src/lib/orders.ts`, `src/app/(payload)/api/checkout/route.ts`, `src/app/(payload)/api/midtrans/notification/route.ts`, `src/emails/{orderConfirmation,adminNewOrder}.ts`, `tests/unit/midtrans.test.ts`, `tests/int/orders.int.spec.ts`

**Interfaces:**
- `verifySignature(n: { order_id: string; status_code: string; gross_amount: string; signature_key: string }, serverKey: string): boolean` — `sha512(order_id + status_code + gross_amount + serverKey)` hex, constant-time compare.
- `mapStatus(transaction_status: string, fraud_status?: string): 'paid'|'pending'|'expired'|'cancelled'|'refunded'|null` — `capture`+`accept` or `settlement` → paid; `pending` → pending; `expire` → expired; `cancel`|`deny` → cancelled; `refund`|`partial_refund` → refunded; `capture`+`challenge` → null (leave pending, set needsReview).
- `createSnapTransaction(order: Order): Promise<{ token: string; redirectUrl: string }>` via `midtrans-client` Snap, `isProduction = MIDTRANS_IS_PRODUCTION==='true'`, `expiry: { unit: 'hour', duration: 1 }`, item_details include shipping line so the sum equals `gross_amount`.
- `getTransactionStatus(orderNumber: string): Promise<MidtransStatus>` (Core API status).
- `createOrder(payload, input: { lines; contact; fulfilment; shippingOptionId; address?; locale; customerId? }): Promise<{ order: Order; snapToken: string; statusUrl: string }>` — in one Payload transaction: `priceCart` → `resolveShippingOption` → `holdStock` → create order (`status:'pending'`, `stockHeld:true`, `accessToken` = 32 random hex) → Snap token. If Snap fails: roll back.
- `applyPaymentNotification(payload, n): Promise<'ignored'|'updated'>` — verify signature (else throw 401), re-fetch status, map; idempotent: same status → `'ignored'`. `pending→paid` sends emails. `pending→expired|cancelled` releases stock, `stockHeld:false`. `expired|cancelled → paid`: try `holdStock`; set `paid`, `needsReview:true` regardless (Review Focus 2).
- Status URL: `/[locale]/orders/[number]?t=<accessToken>`.

- [ ] **Step 1: Failing tests:** `midtrans.test.ts` — `verifySignature` true for a known vector built in the test with `crypto.createHash('sha512')`, false when any field or key changes; `mapStatus` table for all cases above. `orders.int.spec.ts` (Midtrans client mocked via `vi.mock`): createOrder with tampered client price ignored (total from DB); stock decremented on create; notification with bad signature → throws, order unchanged; `settlement` twice → second returns `'ignored'`, one confirmation email sent (email adapter spy); `expire` → stock restored; `settlement` after `expire` → status `paid`, `needsReview:true`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement libs + routes (checkout route validates body shape, maps `CartError` to 400 `{ code }`; notification route always returns 200 after a handled outcome, 401 on bad signature). **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: orders and Midtrans payment flow`.

### Task 10: Checkout and order status pages

**Files:**
- Create: `src/app/(site)/[locale]/checkout/page.tsx`, `src/app/(site)/[locale]/orders/[number]/page.tsx`, `src/components/checkout/{ContactForm,AddressForm,ShippingOptions,OrderSummary,PayButton}.tsx`

**Interfaces:**
- Consumes `/api/shipping-rates`, `/api/checkout`, `useCart()`, `getCurrentCustomer()`.
- Snap.js loaded from `https://app.sandbox.midtrans.com/snap/snap.js` (or `app.midtrans.com` when production) with `data-client-key`.

- [ ] **Step 1:** Build checkout: contact (prefilled for logged-in customer), choose Dikirim / Ambil di Cabang; delivery shows address form (saved addresses selectable when logged in) and fetches rates once postal code is 5 digits; pickup shows the 3 branches. Summary always from server response. Pay → `/api/checkout` → `window.snap.pay(token, { onSuccess|onPending|onClose → router.push(statusUrl) })`; cart cleared on order creation. Error codes from the API shown as dictionary messages (e.g. OUT_OF_STOCK names the item).
- [ ] **Step 2:** Order status page: requires matching `t` token or the owning logged-in customer (else 404); shows status stamp, items, shipping/pickup info, tracking number; pending orders show a "Lanjutkan pembayaran" button that reopens Snap with the stored token.
- [ ] **Step 3:** Verify end-to-end in Midtrans sandbox with a tunnel (`npx cloudflared tunnel --url http://localhost:3000`, set notification URL in Midtrans dashboard to `<tunnel>/api/midtrans/notification`): QRIS sandbox payment → order turns `paid`, emails sent; let one expire → stock restored. Commit `feat: checkout and order status pages`.

### Task 11: Business & Partnerships and contact forms

**Files:**
- Create: `src/app/(site)/[locale]/business/page.tsx`, `src/components/forms/InquiryForm.tsx`, `src/app/(payload)/api/inquiries/route.ts`, `src/lib/rateLimit.ts`, `tests/unit/rateLimit.test.ts`, `tests/int/inquiries.int.spec.ts`
- Modify: `src/app/(site)/[locale]/contact/page.tsx`

**Interfaces:**
- `rateLimit(key: string, limit: number, windowMs: number, now?: number): boolean` — in-memory sliding window. Comment: `// shortcut: per-instance memory, resets on cold start; move to Postgres/Redis when traffic is real`.
- `POST /api/inquiries` body `{ type, businessName?, name, email, phone, message, website }` — `website` is the honeypot (non-empty → return 200 without saving); 5 requests / 10 min / IP; validates email format and lengths (message ≤ 2000); creates `inquiries` doc with `overrideAccess:false`; emails `ADMIN_NOTIFY_EMAIL`.

- [ ] **Step 1: Failing tests:** `rateLimit` allows 5 then blocks the 6th within the window and allows again after it; inquiries route: honeypot filled → 200 and no doc; invalid email → 400; valid → doc created with status `new`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; Business page sections: production capability (roastery 12kg batches, central kitchen), wholesale beans, pastry supply & bulk orders, corporate orders, collaboration, stats (12kg / 24h), form with type select. Contact page gets the same form with `type:'contact'`. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: partnership and contact inquiries`.

### Task 12: Search and SEO

**Files:**
- Create: `src/app/(site)/[locale]/search/page.tsx`, `src/components/site/SearchBar.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/seo.ts`, `tests/unit/seo.test.ts`
- Modify: every page's `generateMetadata`

**Interfaces:**
- `pageMetadata({ locale, path, title, description, image? }): Metadata` — canonical `${SITE_URL}/${locale}${path}`, `alternates.languages` `{ id, en, 'x-default': id }`, Open Graph.
- `branchJsonLd(branch): object` (schema.org `CafeOrCoffeeShop`, address, openingHours, geo/url); `productJsonLd(product, locale): object` (`Product` + `Offer` in IDR, availability from stock).
- Search: `?q=` (min 2 chars) queries products, pastries, menu items and articles with Payload `like` on localized name/title; results grouped by type.

- [ ] **Step 1: Failing test** `seo.test.ts`: `pageMetadata({locale:'en', path:'/menu', …})` → canonical `https://<site>/en/menu`, languages.id `…/id/menu`; `productJsonLd` offers price equals the lowest variant price and `availability` is `OutOfStock` when all variants have stock 0.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement and wire metadata + JSON-LD on Home, Locations detail, product pages, articles. Sitemap lists every page × 2 locales plus products, branches, articles. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: search, metadata, sitemap and structured data`.

### Task 13: Polish pass and Vercel demo deploy

**Files:**
- Modify: as needed; `README.md` (deploy + demo checklist)

- [ ] **Step 1:** Motion pass: page-section reveal (opacity/translate 12px, 500 ms, easing token) via IntersectionObserver in one small client component; hero rise-in; hover states on cards/buttons. Nothing animates under `prefers-reduced-motion`.
- [ ] **Step 2:** Run `npm test`, `npx tsc --noEmit`, `npm run build` → all pass.
- [ ] **Step 3:** Lighthouse (mobile) on `/id`, `/id/shop`, a product page: Performance ≥ 85, Accessibility ≥ 95, SEO ≥ 95. Fix what blocks those.
- [ ] **Step 4:** Deploy to Vercel (owner's account): set env vars, Postgres via Vercel Marketplace, Blob store, run seed against production DB, set Midtrans sandbox notification URL to `<vercel-url>/api/midtrans/notification`. Smoke test on the deployed URL: both locales, every nav link, one sandbox purchase (delivery) and one pickup purchase, one B2B inquiry, admin login.
- [ ] **Step 5:** README demo checklist (admin login, sample flows, what is placeholder: photos, branch WhatsApp numbers, policy texts). Commit `chore: polish and demo deploy notes`.
