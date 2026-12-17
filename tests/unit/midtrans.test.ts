import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { isDemoPayment, mapStatus, verifySignature } from '@/lib/midtrans'

const key = 'SB-Mid-server-TEST'
const n = { order_id: 'BB-261218-AB12', status_code: '200', gross_amount: '170000.00' }
const sig = createHash('sha512').update(n.order_id + n.status_code + n.gross_amount + key).digest('hex')

describe('verifySignature', () => {
  it('accepts the Midtrans sha512 signature', () => {
    expect(verifySignature({ ...n, signature_key: sig }, key)).toBe(true)
  })
  it.each([
    ['order_id', { ...n, order_id: 'BB-261218-XXXX' }],
    ['status_code', { ...n, status_code: '201' }],
    ['gross_amount', { ...n, gross_amount: '1.00' }],
  ])('rejects a changed %s', (_f, changed) => {
    expect(verifySignature({ ...changed, signature_key: sig }, key)).toBe(false)
  })
  it('rejects another key, a short or a missing signature', () => {
    expect(verifySignature({ ...n, signature_key: sig }, 'other')).toBe(false)
    expect(verifySignature({ ...n, signature_key: 'abc' }, key)).toBe(false)
    expect(verifySignature({ ...n, signature_key: undefined as never }, key)).toBe(false)
  })
})

describe('mapStatus', () => {
  it.each([
    ['capture', 'accept', 'paid'],
    ['settlement', undefined, 'paid'],
    ['pending', undefined, 'pending'],
    ['expire', undefined, 'expired'],
    ['cancel', undefined, 'cancelled'],
    ['deny', undefined, 'cancelled'],
    ['refund', undefined, 'refunded'],
    ['partial_refund', undefined, 'refunded'],
    ['capture', 'challenge', null],
    ['weird', undefined, null],
  ])('%s/%s → %s', (s, f, want) => {
    expect(mapStatus(s, f)).toBe(want)
  })
})

describe('isDemoPayment', () => {
  const env = { ...process.env }
  const run = (e: Record<string, string | undefined>) => {
    process.env = { ...env, MIDTRANS_SERVER_KEY: '', MIDTRANS_IS_PRODUCTION: 'false', PAYMENT_DEMO: undefined, ...e }
    const r = isDemoPayment()
    process.env = env
    return r
  }
  it('needs an explicit PAYMENT_DEMO=true', () => {
    expect(run({})).toBe(false)
    expect(run({ PAYMENT_DEMO: 'true' })).toBe(true)
  })
  it('is never on with a Midtrans key or in Midtrans production', () => {
    expect(run({ PAYMENT_DEMO: 'true', MIDTRANS_SERVER_KEY: 'SB-x' })).toBe(false)
    expect(run({ PAYMENT_DEMO: 'true', MIDTRANS_IS_PRODUCTION: 'true' })).toBe(false)
  })
})
