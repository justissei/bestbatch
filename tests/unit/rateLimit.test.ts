import { describe, expect, it } from 'vitest'
import { rateLimit } from '@/lib/rateLimit'

describe('rateLimit', () => {
  it('allows 5, blocks the 6th, allows again after the window', () => {
    const key = `ip-${Math.random()}`
    const t0 = 1_000_000
    for (let i = 0; i < 5; i++) expect(rateLimit(key, 5, 600_000, t0 + i)).toBe(true)
    expect(rateLimit(key, 5, 600_000, t0 + 10)).toBe(false)
    expect(rateLimit(key, 5, 600_000, t0 + 600_001)).toBe(true)
  })
  it('keeps keys apart', () => {
    for (let i = 0; i < 5; i++) rateLimit('a-key', 5, 1000, 1)
    expect(rateLimit('b-key', 5, 1000, 1)).toBe(true)
  })
})
