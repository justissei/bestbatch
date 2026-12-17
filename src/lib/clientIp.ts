/** Client IP for rate limits. x-real-ip is set by the proxy (Vercel); the first x-forwarded-for entry is client-controlled. */
export function clientIp(req: Request): string {
  const real = req.headers.get('x-real-ip')
  if (real) return real.trim()
  const fwd = req.headers.get('x-forwarded-for')?.split(',').map((s) => s.trim()).filter(Boolean)
  return fwd?.at(-1) || 'unknown'
}
