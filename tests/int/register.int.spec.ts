import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, resetDb } from './helpers'

let payload: Payload
beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['customers'])
})

describe('customer sign-up (email verification off until a sending domain is verified)', () => {
  it('a new customer can sign in right after registering', async () => {
    await payload.create({ collection: 'customers', data: { email: 'baru@test.local', password: 'test-password-1', name: 'Baru' }, overrideAccess: false })
    const r = await payload.login({ collection: 'customers', data: { email: 'baru@test.local', password: 'test-password-1' } })
    expect(r.token).toBeTruthy()
  })
})
