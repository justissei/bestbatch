/** BB-YYMMDD-XXXX with the date in Asia/Jakarta. Uniqueness is enforced by the DB index; caller retries on clash. */
export function newOrderNumber(date: Date, rand: () => number = Math.random): string {
  const jkt = new Date(date.getTime() + 7 * 3600_000)
  const ymd = jkt.toISOString().slice(2, 10).replace(/-/g, '')
  const suffix = Array.from({ length: 4 }, () => Math.floor(rand() * 36).toString(36)).join('').toUpperCase()
  return `BB-${ymd}-${suffix}`
}
