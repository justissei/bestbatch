import type { Payload } from 'payload'
import { CartError } from '@/lib/pricing'

type StockLine = { product: number | { id: number }; variantId: string; qty: number; name?: string }

async function withClient<T>(payload: Payload, fn: (q: (text: string, params: unknown[]) => Promise<{ rowCount: number | null }>) => Promise<T>): Promise<T> {
  // Payload's postgres adapter exposes its pg Pool; use a dedicated client for a real transaction.
  const pool = (payload.db as unknown as { pool: import('pg').Pool }).pool
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const out = await fn((text, params) => client.query(text, params))
    await client.query('COMMIT')
    return out
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {})
    throw e
  } finally {
    client.release()
  }
}

const table = (payload: Payload) => `"${(payload.db as unknown as { schemaName?: string }).schemaName || 'public'}"."products_variants"`

/** Atomically reserve stock for every line, or nothing at all. */
export async function holdStock(payload: Payload, items: StockLine[]): Promise<void> {
  await withClient(payload, async (q) => {
    // Same lock order for every buyer, so two carts with {A,B} and {B,A} cannot deadlock.
    for (const i of [...items].sort((a, b) => a.variantId.localeCompare(b.variantId))) {
      const r = await q(`UPDATE ${table(payload)} SET stock = stock - $1 WHERE id = $2 AND stock >= $1`, [i.qty, i.variantId])
      if (!r.rowCount) throw new CartError('OUT_OF_STOCK', i.name)
    }
  })
}

export async function releaseStock(payload: Payload, items: StockLine[]): Promise<void> {
  await withClient(payload, async (q) => {
    for (const i of items) await q(`UPDATE ${table(payload)} SET stock = stock + $1 WHERE id = $2`, [i.qty, i.variantId])
  })
}

/** Atomically move an order from one status to another. False when someone else moved it first. */
export async function claimStatus(payload: Payload, orderId: number, from: string, to: string): Promise<boolean> {
  const schema = (payload.db as unknown as { schemaName?: string }).schemaName || 'public'
  return withClient(payload, async (q) => {
    const r = await q(`UPDATE "${schema}"."orders" SET status = $1 WHERE id = $2 AND status = $3`, [to, orderId, from])
    return !!r.rowCount
  })
}
