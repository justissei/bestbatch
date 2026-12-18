import { expect, it } from 'vitest'
import { groupPastries, PASTRY_CATEGORIES } from '@/lib/pastryGroups'

const p = (id: number, category: string, featured = false) => ({ id, category, featured, order: id })

it('groups by category in the fixed order, signatures first, empty groups dropped', () => {
  const g = groupPastries([p(1, 'baked'), p(2, 'pastry'), p(3, 'pastry', true), p(4, 'baked')])
  expect(g.map((x) => x.category)).toEqual(['pastry', 'baked'])
  expect(g[0].items.map((x) => x.id)).toEqual([3, 2])
  expect(g[1].items.map((x) => x.id)).toEqual([1, 4])
})

it('filters to one category', () => {
  expect(groupPastries([p(1, 'cake'), p(2, 'pastry')], 'cake').map((x) => x.category)).toEqual(['cake'])
})

it('treats a missing category as pastry', () => {
  expect(groupPastries([{ id: 1, featured: false, order: 0 }])[0].category).toBe('pastry')
  expect(PASTRY_CATEGORIES).toEqual(['pastry', 'cake', 'baked'])
})
