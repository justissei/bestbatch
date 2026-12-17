import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrStaff } from '@/access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Konten' },
  access: { read: anyone, create: isAdminOrStaff, update: isAdminOrStaff, delete: isAdminOrStaff },
  fields: [{ name: 'alt', type: 'text', required: true, localized: true }],
  upload: {
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumb', width: 480 },
      { name: 'card', width: 960 },
      { name: 'wide', width: 1920 },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
}
