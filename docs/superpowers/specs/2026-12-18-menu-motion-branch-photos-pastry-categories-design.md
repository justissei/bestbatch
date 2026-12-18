# Menu motion, branch photos, pastry categories

Owner-approved in conversation, 2026-12-18.

## Why
The mobile menu snapped open and shut; branch pages showed a map instead of the place; the pastry kitchen also makes cakes, chiffon and cookies that do not belong under "pastry" but have nowhere else to go.

## Decisions (owner)
1. Tagline everywhere: "Uncommonly Made ◆ Uncommon Goods".
2. Mobile menu animates: sheet fades and drops in (ease-out, ~300ms), leaves faster (ease-in, ~200ms); links stagger in; the burger's two lines turn into an X. Instant under reduced motion.
3. Journal and Contact look and behave exactly like the main menu links (same size, same effect).
4. Glass: back-to-top button, and the mobile menu sheet (slightly transparent, frosted). The header and the open sheet read as one nav surface, so the site keeps two glass surfaces (nav, back-to-top).
5. Branch page: embedded map replaced by a photo carousel. Swipe or prev/next buttons, position counter, no loop and no repeated photo. "Open in Google Maps" button stays.
6. Pastries stay one collection with a new required `category`: Pastry, Cake & Chiffon, Cookies & Baked Goods. Page name stays "Pastry".

## Approaches considered
- Pastry: one collection + category (chosen: one admin list, existing filter chips) vs a separate collection/page (more nav, double entry).
- Carousel: native CSS scroll-snap + two buttons (chosen: swipe is the browser's own, no dependency) vs a carousel library (looping libraries clone slides, which the owner does not want).
- Menu animation: CSS transitions with the sheet always mounted and hidden by `visibility` (chosen: exit animates, stays out of tab order) vs GSAP timelines (more code for the same result).

## My calls (builder)
- The sheet moves out of `<header>`: a `backdrop-filter` on the header makes it the containing block for a fixed child, which cut the sheet off before.
- Admin: Branch gets `photos` (multiple uploads). Carousel = `photos`, falling back to `image`, de-duplicated by id. `mapsEmbedUrl` is hidden in admin, column kept (no data dropped).
- Pastry page: one section per category (in the order above), chips to filter like the Menu page. Signature items sort first in their category and carry a "Signature" stamp next to the existing "Seasonal" stamp. Existing pastries default to Pastry.
- Pastry lead copy no longer says "three-day lamination" only; it names pastry, cake and cookies baked in the central kitchen (facts already on the site).
