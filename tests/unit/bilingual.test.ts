import { describe, expect, it } from 'vitest'
import { pickLocale } from '@/lib/bilingual'

const doc = { name: 'Kerinci', description: 'Manis', descriptionEn: 'Sweet', process: 'Giling basah', processEn: '', hours: [{ label: 'Senin', labelEn: 'Monday' }] }

describe('pickLocale', () => {
  it('shows Indonesian on the Indonesian site and drops the English twins', () => {
    expect(pickLocale(doc, 'id')).toEqual({ name: 'Kerinci', description: 'Manis', process: 'Giling basah', hours: [{ label: 'Senin' }] })
  })
  it('shows English on the English site, falling back to Indonesian when English is empty', () => {
    expect(pickLocale(doc, 'en')).toEqual({ name: 'Kerinci', description: 'Sweet', process: 'Giling basah', hours: [{ label: 'Monday' }] })
  })
  it('falls back for empty rich text', () => {
    const rt = (text: string) => ({ root: { children: [{ children: text ? [{ text }] : [] }] } })
    expect(pickLocale({ body: rt('Halo'), bodyEn: rt('') }, 'en')).toEqual({ body: rt('Halo') })
  })
})
