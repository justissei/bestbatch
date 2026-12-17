import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

function refreshSite() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Outside a Next request (seed script, tests): nothing cached to refresh.
  }
}

/** CMS edits show on the site right away instead of waiting for the 5-minute revalidate. */
export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc }) => { refreshSite(); return doc }
export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc }) => { refreshSite(); return doc }
export const revalidateGlobal: GlobalAfterChangeHook = ({ doc }) => { refreshSite(); return doc }
