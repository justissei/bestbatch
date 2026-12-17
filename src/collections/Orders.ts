import { APIError, type CollectionAfterChangeHook, type CollectionBeforeChangeHook, type CollectionConfig, type Field } from 'payload'
import { releaseStock } from '@/lib/stock'
import { isAdmin, isAdminFieldLevel, isAdminOrStaff, isStaffUser } from '@/access'

const addressFields: Field[] = [
  { name: 'recipient', type: 'text' },
  { name: 'phone', type: 'text' },
  { name: 'line1', type: 'textarea' },
  { name: 'city', type: 'text' },
  { name: 'province', type: 'text' },
  { name: 'postalCode', type: 'text' },
]

// Money, items and identity are written by the server only; staff may move status and add tracking.
const locked = { update: isAdminFieldLevel }


/** Only a verified Midtrans notification marks an order paid; people in the admin cannot. */
const noManualPaid: CollectionBeforeChangeHook = ({ data, originalDoc, req, operation }) => {
  if (req.user && operation === 'update' && data.status === 'paid' && originalDoc?.status !== 'paid') {
    throw new APIError('Status "Dibayar" hanya dari notifikasi Midtrans.', 400, null, true)
  }
  return data
}

/** Staff cancelling or expiring a pending order gives its held stock back. */
const releaseOnManualCancel: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  if (!req.user || operation !== 'update' || !previousDoc?.stockHeld || previousDoc.status !== 'pending') return doc
  if (doc.status !== 'cancelled' && doc.status !== 'expired') return doc
  const items = (doc.items ?? []).map((i: { product: number | { id: number }; variantId: string; qty: number }) => ({
    product: typeof i.product === 'object' ? i.product.id : i.product, variantId: i.variantId, qty: i.qty,
  }))
  await releaseStock(req.payload, items)
  return req.payload.update({ collection: 'orders', id: doc.id, data: { stockHeld: false }, overrideAccess: true, req })
}

export const Orders: CollectionConfig = {
  slug: 'orders',
  hooks: { beforeChange: [noManualPaid], afterChange: [releaseOnManualCancel] },
  labels: { singular: 'Pesanan', plural: 'Pesanan' },
  admin: { useAsTitle: 'number', group: 'Penjualan', defaultColumns: ['number', 'status', 'total', 'fulfilment', 'createdAt'] },
  access: {
    read: ({ req }) => {
      if (isStaffUser(req)) return true
      if (req.user?.collection === 'customers') return { customer: { equals: req.user.id } }
      return false
    },
    create: isAdmin,
    update: isAdminOrStaff,
    delete: isAdmin,
  },
  defaultSort: '-createdAt',
  fields: [
    { name: 'number', type: 'text', required: true, unique: true, index: true, access: locked },
    // Guest link secret. Hidden from every API response; read with overrideAccess on the server.
    { name: 'accessToken', type: 'text', required: true, index: true, access: { read: () => false, update: () => false }, admin: { hidden: true } },
    { name: 'customer', type: 'relationship', relationTo: 'customers', index: true, access: locked },
    {
      name: 'contact',
      type: 'group',
      access: locked,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
        { name: 'phone', type: 'text', required: true },
      ],
    },
    {
      name: 'fulfilment',
      type: 'select',
      required: true,
      access: locked,
      options: [
        { label: 'Dikirim', value: 'delivery' },
        { label: 'Ambil di cabang', value: 'pickup' },
      ],
    },
    { name: 'pickupBranch', type: 'relationship', relationTo: 'branches', access: locked },
    { name: 'address', type: 'group', access: locked, fields: addressFields },
    {
      name: 'shipping',
      type: 'group',
      access: locked,
      fields: [
        { name: 'optionId', type: 'text' },
        { name: 'courier', type: 'text' },
        { name: 'service', type: 'text' },
        { name: 'label', type: 'text' },
        { name: 'etd', type: 'text' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      access: locked,
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        { name: 'variantId', type: 'text', required: true },
        { name: 'name', type: 'text', required: true },
        { name: 'variantLabel', type: 'text', required: true },
        { name: 'grind', type: 'text' },
        { name: 'unitPrice', type: 'number', required: true },
        { name: 'qty', type: 'number', required: true },
        { name: 'lineTotal', type: 'number', required: true },
        { name: 'weightGrams', type: 'number' },
      ],
    },
    { name: 'subtotal', type: 'number', required: true, access: locked },
    { name: 'shippingCost', type: 'number', required: true, defaultValue: 0, access: locked },
    { name: 'total', type: 'number', required: true, access: locked },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'Menunggu pembayaran', value: 'pending' },
        { label: 'Dibayar', value: 'paid' },
        { label: 'Dikirim / siap diambil', value: 'shipped' },
        { label: 'Selesai', value: 'completed' },
        { label: 'Kedaluwarsa', value: 'expired' },
        { label: 'Dibatalkan', value: 'cancelled' },
        { label: 'Dana dikembalikan', value: 'refunded' },
      ],
    },
    { name: 'trackingNumber', type: 'text', admin: { position: 'sidebar' } },
    { name: 'needsReview', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Pembayaran masuk setelah pesanan kedaluwarsa, atau ditandai fraud challenge.' } },
    { name: 'stockHeld', type: 'checkbox', defaultValue: false, access: locked, admin: { position: 'sidebar', readOnly: true } },
    {
      name: 'payment',
      type: 'group',
      access: locked,
      admin: { position: 'sidebar' },
      fields: [
        { name: 'snapToken', type: 'text', access: { read: isAdminFieldLevel } },
        { name: 'redirectUrl', type: 'text' },
        { name: 'transactionId', type: 'text' },
        { name: 'paymentType', type: 'text' },
        { name: 'rawStatus', type: 'text' },
        { name: 'demo', type: 'checkbox', defaultValue: false },
      ],
    },
    { name: 'locale', type: 'select', defaultValue: 'id', options: ['id', 'en'], access: locked },
    // Ready for loyalty stamps from QR scan / ESB later.
    { name: 'source', type: 'select', defaultValue: 'web', options: ['web'], access: locked },
  ],
}
