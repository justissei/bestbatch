import { getPayload, type Payload, type CollectionSlug } from 'payload'
import config from '@/payload.config'

let cached: Payload | null = null

export async function getTestPayload(): Promise<Payload> {
  if (process.env.DATABASE_SCHEMA !== 'bestbatch_test') throw new Error('tests must run on schema bestbatch_test')
  if (!cached) {
    // Fresh schema each run: avoids drizzle's interactive rename prompts during push.
    const { Client } = await import('pg')
    const pg = new Client({ connectionString: process.env.DATABASE_URL })
    await pg.connect()
    await pg.query('DROP SCHEMA IF EXISTS bestbatch_test CASCADE')
    await pg.end()
    cached = await getPayload({ config: await config })
  }
  return cached
}

export async function resetDb(payload: Payload, slugs: CollectionSlug[]) {
  for (const collection of slugs) {
    await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true })
  }
}

let n = 0
export async function makeUser(payload: Payload, role: 'admin' | 'staff') {
  n += 1
  const doc = await payload.create({
    collection: 'users',
    data: { email: `${role}${n}-${Date.now()}@test.local`, password: 'test-password-1', role },
    overrideAccess: true,
  })
  return { ...doc, collection: 'users' as const }
}
