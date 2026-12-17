import { getPayload } from 'payload'
import config from '@payload-config'
import { cache } from 'react'

export const payload = cache(async () => getPayload({ config }))
