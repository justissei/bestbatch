import type { Order } from '@/payload-types'
import { rupiah } from '@/lib/format'

export function adminNewOrder(order: Order, adminUrl: string) {
  return {
    subject: `${order.payment?.demo ? '[DEMO] ' : ''}[Best Batch] Pesanan baru ${order.number} (${rupiah(order.total)})${order.needsReview ? ' PERLU DITINJAU' : ''}`,
    html: `<p>Pesanan <b>${order.number}</b> dibayar. ${order.fulfilment === 'pickup' ? 'Ambil di cabang.' : 'Dikirim.'} ${order.shipping?.label ?? ''}</p><p><a href="${adminUrl}">Buka di admin</a></p>`,
  }
}
