import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { submitInquiry } from '@/lib/inquiries'

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
  const body = await req.json().catch(() => null)
  const r = await submitInquiry(await getPayload({ config }), body, ip)
  return NextResponse.json(r.body, { status: r.status })
}
