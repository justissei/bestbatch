const hits = new Map<string, number[]>()

// shortcut: per-instance memory, resets on cold start; move to Postgres/Redis when traffic is real
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) { hits.set(key, recent); return false }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear() // crude memory cap
  return true
}
