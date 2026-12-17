import type { Locale } from '@/lib/i18n'

export function waLink(phone: string, message: string): string {
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const reservationMessage = (locale: Locale, branchName: string) =>
  locale === 'id'
    ? `Halo Best Batch ${branchName}, saya mau reservasi meja untuk ... orang pada tanggal ... jam ...`
    : `Hi Best Batch ${branchName}, I'd like to reserve a table for ... people on ... at ...`

export const pastryOrderMessage = (locale: Locale, pastryName?: string) =>
  pastryName
    ? locale === 'id'
      ? `Halo Best Batch, saya mau pesan ${pastryName} sebanyak ... untuk tanggal ...`
      : `Hi Best Batch, I'd like to order ${pastryName}, quantity ..., for ...`
    : locale === 'id'
      ? 'Halo Best Batch, saya mau tanya soal pesanan khusus / catering pastry untuk acara ...'
      : "Hi Best Batch, I'd like to ask about a custom pastry order / catering for ..."
