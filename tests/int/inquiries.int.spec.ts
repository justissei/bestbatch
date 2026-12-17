import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, resetDb } from './helpers'
import { submitInquiry } from '@/lib/inquiries'

let payload: Payload
const ok = { type: 'wholesale', businessName: 'Kafe Uji', name: 'Uji', email: 'uji@example.com', phone: '081200000000', message: 'Butuh 10 kg per bulan.', website: '' }
const count = async () => (await payload.find({ collection: 'inquiries', overrideAccess: true })).totalDocs

beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['inquiries'])
})

describe('submitInquiry', () => {
  it('drops honeypot hits silently', async () => {
    const r = await submitInquiry(payload, { ...ok, website: 'http://spam' }, 'ip-1')
    expect(r.status).toBe(200)
    expect(await count()).toBe(0)
  })
  it('rejects a bad email and an overlong message', async () => {
    expect((await submitInquiry(payload, { ...ok, email: 'nope' }, 'ip-2')).status).toBe(400)
    expect((await submitInquiry(payload, { ...ok, message: 'x'.repeat(2001) }, 'ip-2')).status).toBe(400)
    expect((await submitInquiry(payload, { ...ok, type: 'hack' }, 'ip-2')).status).toBe(400)
    expect(await count()).toBe(0)
  })
  it('saves a valid inquiry as new, ignoring a client-sent status', async () => {
    const r = await submitInquiry(payload, { ...ok, status: 'closed' } as never, 'ip-3')
    expect(r.status).toBe(200)
    const docs = (await payload.find({ collection: 'inquiries', overrideAccess: true })).docs
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({ type: 'wholesale', status: 'new', email: 'uji@example.com' })
  })
  it('rate limits the 6th request from one IP', async () => {
    const codes = []
    for (let i = 0; i < 6; i++) codes.push((await submitInquiry(payload, { ...ok, email: 'bad' }, 'ip-burst')).status)
    expect(codes.slice(0, 5)).toEqual([400, 400, 400, 400, 400])
    expect(codes[5]).toBe(429)
  })
})
