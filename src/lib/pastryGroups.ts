export const PASTRY_CATEGORIES = ['pastry', 'cake', 'baked'] as const
export type PastryCategory = (typeof PASTRY_CATEGORIES)[number]

type Item = { category?: string | null; featured?: boolean | null; order?: number | null }

/** One group per category in a fixed order; signatures first, then admin order. Empty groups are dropped. */
export function groupPastries<T extends Item>(items: T[], only?: PastryCategory) {
  const sorted = [...items].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || (a.order ?? 0) - (b.order ?? 0))
  return PASTRY_CATEGORIES.filter((c) => !only || c === only)
    .map((category) => ({ category, items: sorted.filter((x) => (x.category || 'pastry') === category) }))
    .filter((g) => g.items.length)
}
