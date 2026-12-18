import { revalidateGlobal } from '@/hooks/revalidate'
import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { bilingual } from '@/fields/bilingual'

export const Site: GlobalConfig = {
  slug: 'site',
  hooks: { afterChange: [revalidateGlobal] },
  label: 'Site settings',
  admin: { group: 'Admin' },
  access: { read: anyone, update: isAdmin },
  fields: [
    {
      type: 'group',
      name: 'contact',
      fields: [
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text' },
        { name: 'whatsapp', type: 'text', admin: { description: 'Head-office WhatsApp (pastry, catering, B2B). Format: 62812xxxx' } },
        { name: 'address', type: 'textarea' },
        { name: 'instagram', type: 'text' },
        { name: 'tiktok', type: 'text' },
      ],
    },
    {
      name: 'shippingCouriers',
      type: 'text',
      defaultValue: 'jne,sicepat,jnt,anteraja,gojek,grab',
      admin: { description: 'Biteship courier codes, comma separated.' },
    },
  ],
}
