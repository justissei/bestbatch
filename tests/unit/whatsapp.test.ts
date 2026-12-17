import { describe, expect, it } from 'vitest'
import { pastryOrderMessage, reservationMessage, waLink } from '@/lib/whatsapp'

describe('waLink', () => {
  it('normalises Indonesian numbers and encodes the message', () => {
    expect(waLink('0812-3456 789', 'Halo kak')).toBe('https://wa.me/628123456789?text=Halo%20kak')
    expect(waLink('+62 812', 'x')).toBe('https://wa.me/62812?text=x')
  })
})

describe('prefilled messages', () => {
  it('mention the branch or pastry', () => {
    expect(reservationMessage('id', 'Sunter')).toContain('Sunter')
    expect(pastryOrderMessage('en', 'Butter Croissant')).toContain('Butter Croissant')
    expect(pastryOrderMessage('id')).toMatch(/catering/i)
  })
})
