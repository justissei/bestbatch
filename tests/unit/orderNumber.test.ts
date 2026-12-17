import { describe, expect, it } from 'vitest'
import { newOrderNumber } from '@/lib/orderNumber'

describe('newOrderNumber', () => {
  it('uses the Jakarta date and 4 base-36 chars', () => {
    expect(newOrderNumber(new Date('2026-12-18T10:00:00+07:00'), () => 0)).toBe('BB-261218-0000')
    // 23:30 UTC on the 17th is already the 18th in Jakarta.
    expect(newOrderNumber(new Date('2026-12-17T23:30:00Z'), () => 0)).toBe('BB-261218-0000')
    expect(newOrderNumber(new Date(), Math.random)).toMatch(/^BB-\d{6}-[0-9A-Z]{4}$/)
  })
})
