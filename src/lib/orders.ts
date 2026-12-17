import { randomBytes } from 'node:crypto'
import type { Payload } from 'payload'
import type { Order } from '@/payload-types'
import type { CartLine } from '@/lib/cart'
import type { Locale } from '@/lib/i18n'
import { priceCart } from '@/lib/pricing'
import { claimStatus, holdStock, releaseStock } from '@/lib/stock'
import { isPostalCode, resolveShippingOption } from '@/lib/shipping'
import { shippingDeps } from '@/lib/shippingDeps'
import { newOrderNumber } from '@/lib/orderNumber'
import { createSnapTransaction, getTransactionStatus, mapStatus, verifySignature, type MidtransStatus } from '@/lib/midtrans'
import { orderConfirmation } from '@/emails/orderConfirmation'
import { adminNewOrder } from '@/emails/adminNewOrder'

export type OrderErrorCode = 'SHIPPING' | 'CONTACT'
export class OrderError extends Error {
  name = 'OrderError' as const
  constructor(public code: OrderErrorCode) { super(code) }
}
export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

type Address = { recipient: string; phone: string; line1: string; city: string; province: string; postalCode: string }
export type CheckoutInput = {
  lines: CartLine[]
  contact: { name: string; email: string; phone: string }
  fulfilment: 'delivery' | 'pickup'
  shippingOptionId: string
  address?: Address
  locale: Locale
  customerId?: number
}
type SnapFn = (o: Order) => Promise<{ token: string; redirectUrl: string }>
export type PaymentDeps = { serverKey: string; getStatus: (orderNumber: string) => Promise<MidtransStatus> }

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
export const statusPath = (o: Pick<Order, 'number' | 'locale'>, token: string) => `/${o.locale || 'id'}/orders/${o.number}?t=${token}`

const str = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null)

function cleanContact(c: CheckoutInput['contact']) {
  const name = str(c?.name, 120), email = str(c?.email, 200), phone = str(c?.phone, 30)
  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !/^[+\d][\d\s-]{6,}$/.test(phone)) throw new OrderError('CONTACT')
  return { name, email, phone }
}

function cleanAddress(a?: Address): Address {
  const out = {
    recipient: str(a?.recipient, 120), phone: str(a?.phone, 30), line1: str(a?.line1, 500),
    city: str(a?.city, 120), province: str(a?.province, 120), postalCode: str(a?.postalCode, 5),
  }
  if (Object.values(out).some((v) => !v) || !isPostalCode(out.postalCode)) throw new OrderError('CONTACT')
  return out as Address
}

/** Price, hold stock, store the order, then get a payment token. Stock is given back if anything after the hold fails. */
export async function createOrder(payload: Payload, input: CheckoutInput, deps: { snap?: SnapFn; demo?: boolean } = {}) {
  const contact = cleanContact(input.contact)
  const locale = input.locale
  const cart = await priceCart(payload, input.lines, locale)
  if (typeof input.shippingOptionId !== 'string') throw new OrderError('SHIPPING')
  const pickup = input.shippingOptionId.startsWith('pickup:')
  const address = pickup ? undefined : cleanAddress(input.address)
  const option = await resolveShippingOption(
    String(input.shippingOptionId ?? ''),
    { destinationPostalCode: address?.postalCode, weightGrams: cart.weightGrams, itemsValue: cart.subtotal, locale },
    await shippingDeps(payload, locale),
  )
  if (!option) throw new OrderError('SHIPPING')

  let branchId: number | undefined
  if (option.kind === 'pickup') {
    const b = await payload.find({ collection: 'branches', where: { slug: { equals: option.branchSlug } }, depth: 0, limit: 1 })
    branchId = b.docs[0]?.id
    if (!branchId) throw new OrderError('SHIPPING')
  }

  await holdStock(payload, cart.items)
  const accessToken = randomBytes(16).toString('hex')
  let order: Order | undefined
  let gotToken = false
  try {
    for (let attempt = 0; !order; attempt++) {
      try {
        order = await payload.create({
          collection: 'orders',
          overrideAccess: true,
          data: {
            number: newOrderNumber(new Date()),
            accessToken,
            customer: input.customerId,
            contact,
            fulfilment: option.kind === 'pickup' ? 'pickup' : 'delivery',
            pickupBranch: branchId,
            address,
            shipping: { optionId: option.id, courier: option.courier, service: option.service, label: option.label, etd: option.etd },
            items: cart.items,
            subtotal: cart.subtotal,
            shippingCost: option.price,
            total: cart.subtotal + option.price,
            status: 'pending',
            stockHeld: true,
            locale,
            source: 'web',
          },
        })
      } catch (e) {
        if (attempt >= 2) throw e // order number clash is the only expected failure here
      }
    }
    const snap = await (deps.snap ?? createSnapTransaction)(order)
    gotToken = true
    order = await payload.update({ collection: 'orders', id: order.id, overrideAccess: true, data: { payment: { snapToken: snap.token, redirectUrl: snap.redirectUrl, demo: !!deps.demo } } })
    return { order, snapToken: snap.token, redirectUrl: snap.redirectUrl, statusUrl: statusPath(order, accessToken) }
  } catch (e) {
    await releaseStock(payload, cart.items)
    if (order && gotToken) {
      // A payable Snap token exists: keep the order so a late payment has something to land on.
      payload.logger.error({ err: e, order: order.number }, 'order saved without payment data; marked cancelled')
      await payload.update({ collection: 'orders', id: order.id, overrideAccess: true, data: { status: 'cancelled', stockHeld: false, needsReview: true } }).catch(() => {})
    } else if (order) {
      await payload.delete({ collection: 'orders', id: order.id, overrideAccess: true }).catch(() => {})
    }
    throw e
  }
}

async function sendPaidEmails(payload: Payload, order: Order, accessToken: string) {
  const mail = orderConfirmation(order, siteUrl() + statusPath(order, accessToken))
  if (order.payment?.demo) mail.subject = `[DEMO] ${mail.subject}`
  const admin = adminNewOrder(order, `${siteUrl()}/admin/collections/orders/${order.id}`)
  await Promise.allSettled([
    payload.sendEmail({ to: order.contact.email, ...mail }),
    process.env.ADMIN_NOTIFY_EMAIL ? payload.sendEmail({ to: process.env.ADMIN_NOTIFY_EMAIL, ...admin }) : null,
  ])
}

type Notification = { order_id: string; status_code: string; gross_amount: string; signature_key: string; transaction_status?: string }

/** The only way an order becomes paid. Idempotent: replays return 'ignored'. */
export async function applyPaymentNotification(payload: Payload, n: Notification, deps: PaymentDeps): Promise<'ignored' | 'updated'> {
  if (!deps.serverKey || !verifySignature(n, deps.serverKey)) throw new HttpError(401, 'bad signature')
  const found = await payload.find({ collection: 'orders', where: { number: { equals: n.order_id } }, depth: 0, limit: 1, overrideAccess: true, showHiddenFields: true })
  const order = found.docs[0]
  if (!order) return 'ignored'
  // Never trust the notification body: re-fetch from Midtrans.
  return applyLiveStatus(payload, order, await deps.getStatus(order.number))
}

async function applyLiveStatus(payload: Payload, order: Order, live: MidtransStatus): Promise<'ignored' | 'updated'> {
  const next = mapStatus(live.transaction_status, live.fraud_status)
  const payment = { ...order.payment, transactionId: live.transaction_id, paymentType: live.payment_type, rawStatus: live.transaction_status }

  if (next === null) {
    // Fraud challenge or unknown: keep pending, flag for staff.
    if (order.needsReview && order.payment?.rawStatus === live.transaction_status) return 'ignored'
    await payload.update({ collection: 'orders', id: order.id, overrideAccess: true, data: { needsReview: true, payment } })
    return 'updated'
  }
  if (next === order.status) return 'ignored'
  if (['paid', 'shipped', 'completed', 'refunded'].includes(order.status) && next !== 'refunded') return 'ignored'
  // Two notifications at once: only the one that wins this update applies stock and email effects.
  if (!(await claimStatus(payload, order.id, order.status, next))) return 'ignored'

  const items = (order.items ?? []).map((i) => ({ product: i.product as number, variantId: i.variantId, qty: i.qty, name: i.name }))
  const data: Partial<Order> = { status: next, payment }

  if (next === 'paid') {
    const amountOk = Math.round(Number(live.gross_amount)) === order.total
    if (!order.stockHeld) {
      // Late payment after expiry: try to take the stock again; staff decide either way.
      data.stockHeld = await holdStock(payload, items).then(() => true, () => false)
      data.needsReview = true
    }
    if (!amountOk) data.needsReview = true
  } else if ((next === 'expired' || next === 'cancelled') && order.stockHeld) {
    await releaseStock(payload, items)
    data.stockHeld = false
  }

  const updated = await payload.update({ collection: 'orders', id: order.id, overrideAccess: true, data })
  if (next === 'paid') await sendPaidEmails(payload, updated, order.accessToken)
  return 'updated'
}

const STALE_MS = 70 * 60_000 // Snap tokens expire after 1 hour

/**
 * Frees stock held by pending orders nobody paid. Midtrans only sends "expire" when a payment was started,
 * so abandoned checkouts are swept here. Returns how many orders changed.
 */
export async function sweepStaleOrders(payload: Payload, now: Date, deps: { getStatus: PaymentDeps['getStatus'] }): Promise<number> {
  const stale = await payload.find({
    collection: 'orders',
    where: { and: [{ status: { equals: 'pending' } }, { stockHeld: { equals: true } }, { createdAt: { less_than: new Date(now.getTime() - STALE_MS).toISOString() } }] },
    depth: 0, limit: 25, overrideAccess: true, showHiddenFields: true,
  })
  let changed = 0
  for (const order of stale.docs) {
    const live = await deps.getStatus(order.number).catch(() => null)
    // No transaction at Midtrans (never opened) counts as expired; a real status is applied as usual.
    const status = live ?? { order_id: order.number, transaction_status: 'expire', status_code: '407', gross_amount: `${order.total}.00` }
    if (status.transaction_status === 'pending') continue
    if ((await applyLiveStatus(payload, order, status)) === 'updated') changed++
  }
  return changed
}

export const midtransDeps = (): PaymentDeps => ({ serverKey: process.env.MIDTRANS_SERVER_KEY || '', getStatus: getTransactionStatus })
