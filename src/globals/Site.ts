import { revalidateGlobal } from '@/hooks/revalidate'
import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

export const Site: GlobalConfig = {
  slug: 'site',
  hooks: { afterChange: [revalidateGlobal] },
  label: 'Pengaturan situs',
  admin: { group: 'Admin' },
  access: { read: anyone, update: isAdmin },
  fields: [
    {
      type: 'group',
      name: 'contact',
      fields: [
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text' },
        { name: 'whatsapp', type: 'text', admin: { description: 'WhatsApp pusat (pastry, catering, B2B). Format 62812xxxx' } },
        { name: 'address', type: 'textarea', localized: true },
        { name: 'instagram', type: 'text' },
        { name: 'tiktok', type: 'text' },
      ],
    },
    {
      name: 'grindOptions',
      type: 'array',
      admin: { description: 'Pilihan gilingan biji kopi (bahasa barista). Urutan = urutan tampil.' },
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', validate: requiredInDefaultLocale, localized: true },
        { name: 'description', type: 'text', localized: true },
      ],
    },
    {
      name: 'shippingCouriers',
      type: 'text',
      defaultValue: 'jne,sicepat,jnt,anteraja,gojek,grab',
      admin: { description: 'Kode kurir Biteship dipisah koma.' },
    },
  ],
}
