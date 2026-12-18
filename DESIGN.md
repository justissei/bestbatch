# Best Batch — design direction

Source of truth for UI work. Filter: antislop (DURING). Owner decisions are marked (owner).

Design Read: brand site + shop for specialty-coffee and pastry customers in Jakarta (mid to upper-mid market) and B2B buyers, in an editorial print language (roast log, bake sheet, batch stamp), dial ENERGY 2 / RHYTHM 3 / MOTION 2.

## Identity
- Palette (owner): pure monochrome. ink #232322, paper #f6f5f2, paper-2 #efeeea, grey-900 #3a3a38, grey-700 #6f706f (text-safe on paper, darkened from #8b8c8e to pass 4.5:1), grey-300 #d8d6d0, grey-200 #e4e2dc, grey-100 #ecece8, line rgba(35,35,34,.14), white. No colour accent.
- Accent (owner): the batch stamp gesture (mono label, 1px ink border, rotated -1.1deg). Used only for real data: lot, roast date, roast profile, order status, branch hours, "Segera Hadir".
- Type: Oswald (headings, uppercase) because the brand is a production house: condensed, stencil-like, reads like a crate label. Inter (body, nav, buttons) for long-form legibility in two languages. JetBrains Mono only inside batch stamps (owner), because stamps quote logged data.
- Wordmark: "BEST \ BATCH" set in Oswald. Placeholder until a real logo file exists ([LOGO]).
- Motif: horizontal rules and a "log line" layout (label column + content column), like a roast log sheet. Replaces cards where content is tabular.

## Reasons (R-31)
- Monochrome: owner's brand; lets product photography carry colour.
- Square corners (radius 2px on inputs/buttons, 0 on images): printed-matter feel; pills avoided.
- Shadow: only on overlays (cart drawer, mobile sheet) to mark elevation.
- Glass (owner): two surfaces. (1) The nav: header plus the open mobile menu sheet, read as one panel. Once the page scrolls it shrinks 68px to 56px and turns frosted, so the bar reads as floating over photography without hiding it. The open sheet is frosted too, slightly see-through. (2) The back-to-top button, which floats over content the same way. Nothing else is glass; buttons stay solid ink so the CTA keeps the brand's ink.
- Back to top (owner): one frosted square, bottom right, after a screen of scrolling. Long editorial pages and the shop list are why.
- Motion: section reveal (12px rise, 500ms) to pace long editorial pages; hero rise-in once; hover underline on links, a 6px nudge on log rows, a slight zoom on linked photos; the two hero CTAs lean toward a mouse pointer (max 10px, owner). The mobile menu drops in (300ms ease-out), leaves faster (200ms ease-in), its links stagger, the burger turns into an X. Nothing loops. Off under prefers-reduced-motion.
- Layout rhythm: sections alternate between full-bleed image, two-column log lines, and asymmetric grids so pages don't repeat one template.
- Numbers shown (owner-verified): 12kg max roast batch, 24h bake-to-delivery, 5+ partner cities.
- Photos: honest placeholders labelled "Foto menyusul / Photo coming" until real photography exists.
- Copy: no em dashes, no generic CTAs; CTAs name the action ("Lihat biji kopi", "Chat WhatsApp cabang Sunter").
