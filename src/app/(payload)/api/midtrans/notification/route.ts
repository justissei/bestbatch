import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { applyPaymentNotification, HttpError, midtransDeps } from '@/lib/orders'
import { isDemoPayment } from '@/lib/midtrans'

export async function POST(req: Request) {
  if (isDemoPayment()) return NextResponse.json({ error: 'not configured' }, { status: 404 })
  const body = await req.json().catch(() => null)
  const payload = await getPayload({ config })
  try {
    const outcome = await applyPaymentNotification(payload, body ?? {}, midtransDeps())
    return NextResponse.json({ outcome })
  } catch (e) {
    if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status })
    payload.logger.error({ err: e }, 'midtrans notification failed')
    // 500 makes Midtrans retry later, which is what we want for transient failures.
    return NextResponse.json({ error: 'retry' }, { status: 500 })
  }
}
