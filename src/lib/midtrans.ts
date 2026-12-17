import { createHash, timingSafeEqual } from 'node:crypto'
import midtrans from 'midtrans-client'

export type OrderStatus = 'paid' | 'pending' | 'expired' | 'cancelled' | 'refunded'
export type MidtransStatus = {
  order_id: string
  transaction_status: string
  status_code: string
  gross_amount: string
  fraud_status?: string
  transaction_id?: string
  payment_type?: string
}

export function verifySignature(
  n: { order_id: string; status_code: string; gross_amount: string; signature_key: string },
  serverKey: string,
): boolean {
  if (typeof n.signature_key !== 'string') return false
  const want = createHash('sha512').update(`${n.order_id}${n.status_code}${n.gross_amount}${serverKey}`).digest()
  const got = Buffer.from(n.signature_key, 'hex')
  return got.length === want.length && timingSafeEqual(got, want)
}

export function mapStatus(status: string, fraud?: string): OrderStatus | null {
  switch (status) {
    case 'capture': return fraud === 'accept' ? 'paid' : null
    case 'settlement': return 'paid'
    case 'pending': return 'pending'
    case 'expire': return 'expired'
    case 'cancel':
    case 'deny': return 'cancelled'
    case 'refund':
    case 'partial_refund': return 'refunded'
    default: return null
  }
}

/** Labelled DEMO payment: only on explicit PAYMENT_DEMO=true, and never with a Midtrans key or in Midtrans production. */
export const isDemoPayment = () =>
  process.env.PAYMENT_DEMO === 'true' && !process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_IS_PRODUCTION !== 'true'

const opts = () => ({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '',
})

type SnapOrder = {
  number: string
  total: number
  shippingCost: number
  shipping?: { label?: string | null } | null
  items?: { variantId: string; name: string; variantLabel: string; unitPrice: number; qty: number }[] | null
  contact: { name: string; email: string; phone: string }
}

export async function createSnapTransaction(order: SnapOrder): Promise<{ token: string; redirectUrl: string }> {
  const items = (order.items ?? []).map((i) => ({ id: i.variantId, name: `${i.name} ${i.variantLabel}`.slice(0, 50), price: i.unitPrice, quantity: i.qty }))
  if (order.shippingCost > 0) items.push({ id: 'shipping', name: (order.shipping?.label || 'Ongkir').slice(0, 50), price: order.shippingCost, quantity: 1 })
  const r = await new midtrans.Snap(opts()).createTransaction({
    transaction_details: { order_id: order.number, gross_amount: order.total },
    item_details: items,
    customer_details: { first_name: order.contact.name, email: order.contact.email, phone: order.contact.phone },
    expiry: { unit: 'hour', duration: 1 },
  })
  return { token: r.token, redirectUrl: r.redirect_url }
}

export async function getTransactionStatus(orderNumber: string): Promise<MidtransStatus> {
  return (await new midtrans.CoreApi(opts()).transaction.status(orderNumber)) as unknown as MidtransStatus
}
