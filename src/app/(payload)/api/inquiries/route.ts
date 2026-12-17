import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { submitInquiry } from '@/lib/inquiries'
import { clientIp } from '@/lib/clientIp'

export async function POST(req: Request) {
  const ip = clientIp(req)
  const body = await req.json().catch(() => null)
  const r = await submitInquiry(await getPayload({ config }), body, ip)
  return NextResponse.json(r.body, { status: r.status })
}
