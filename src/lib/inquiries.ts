import type { Payload } from 'payload'
import { rateLimit } from '@/lib/rateLimit'

const TYPES = ['wholesale', 'pastry-supply', 'corporate', 'collaboration', 'contact'] as const
type Result = { status: number; body: { ok?: true; error?: 'INVALID' | 'RATE_LIMITED' | 'UNKNOWN' } }

const text = (v: unknown, max: number, required = true) => {
  if (v === undefined || v === null || v === '') return required ? null : ''
  return typeof v === 'string' && v.trim().length <= max && (!required || v.trim()) ? v.trim() : null
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export async function submitInquiry(payload: Payload, body: Record<string, unknown> | null, ip: string): Promise<Result> {
  if (!rateLimit(`inquiry:${ip}`, 5, 10 * 60_000)) return { status: 429, body: { error: 'RATE_LIMITED' } }
  if (!body || typeof body !== 'object') return { status: 400, body: { error: 'INVALID' } }
  if (body.website) return { status: 200, body: { ok: true } } // honeypot: pretend success

  const type = TYPES.find((t) => t === body.type)
  const data = {
    type,
    businessName: text(body.businessName, 160, false),
    name: text(body.name, 120),
    email: text(body.email, 200),
    phone: text(body.phone, 40),
    message: text(body.message, 2000),
  }
  if (!type || Object.values(data).some((v) => v === null) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email!)) {
    return { status: 400, body: { error: 'INVALID' } }
  }
  try {
    const doc = await payload.create({ collection: 'inquiries', overrideAccess: false, data: data as never })
    if (process.env.ADMIN_NOTIFY_EMAIL) {
      await payload.sendEmail({
        to: process.env.ADMIN_NOTIFY_EMAIL,
        replyTo: data.email!,
        subject: `[Best Batch] ${type}: ${data.businessName || data.name}`,
        html: `<p><b>${esc(data.name!)}</b> ${data.businessName ? `(${esc(data.businessName)})` : ''}<br>${esc(data.email!)} · ${esc(data.phone!)}</p><p>${esc(data.message!).replace(/\n/g, '<br>')}</p><p>ID ${doc.id}</p>`,
      }).catch((e: unknown) => payload.logger.error({ err: e }, 'inquiry email failed'))
    }
    return { status: 200, body: { ok: true } }
  } catch (e) {
    payload.logger.error({ err: e }, 'inquiry failed')
    return { status: 500, body: { error: 'UNKNOWN' } }
  }
}
