import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrStaff } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { bilingual } from '@/fields/bilingual'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content' },
  // Replacing a file deletes the old one, so cached pages must refresh or they point at a missing image.
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  access: { read: anyone, create: isAdminOrStaff, update: isAdminOrStaff, delete: isAdminOrStaff },
  fields: [{ name: 'alt', type: 'text', required: true, admin: { description: 'Describe the photo in a few words, for screen readers and search.' } }],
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
