import type { Order } from '@/payload-types'
import { rupiah } from '@/lib/format'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function orderConfirmation(order: Order, statusUrl: string) {
  const id = order.locale !== 'en'
  const rows = (order.items ?? []).map((i) => `<tr><td>${esc(i.name)} ${esc(i.variantLabel)}${i.grind ? ` (${esc(i.grind)})` : ''} x${i.qty}</td><td align="right">${rupiah(i.lineTotal)}</td></tr>`).join('')
  return {
    subject: id ? `Pesanan ${order.number} sudah dibayar` : `Order ${order.number} is paid`,
    html: `<div style="font-family:Arial,sans-serif;color:#232322;max-width:560px">
<h1 style="font-size:20px">BEST \\ BATCH</h1>
<p>${id ? `Terima kasih, ${esc(order.contact.name)}. Pembayaran untuk pesanan <b>${order.number}</b> sudah kami terima.` : `Thank you, ${esc(order.contact.name)}. We received payment for order <b>${order.number}</b>.`}</p>
<table width="100%" cellpadding="6" style="border-collapse:collapse">${rows}
<tr><td>${id ? 'Ongkir' : 'Shipping'}</td><td align="right">${rupiah(order.shippingCost)}</td></tr>
<tr><td><b>Total</b></td><td align="right"><b>${rupiah(order.total)}</b></td></tr></table>
<p>${esc(order.shipping?.label ?? '')}</p>
<p><a href="${statusUrl}">${id ? 'Lihat status pesanan' : 'View order status'}</a></p></div>`,
  }
}
