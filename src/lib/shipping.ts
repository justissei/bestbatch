import type { Locale } from '@/lib/i18n'

export type ShippingOption = {
  id: string
  kind: 'courier' | 'pickup'
  courier?: string
  service?: string
  label: string
  price: number
  etd?: string
  branchSlug?: string
}
export type CourierError = 'UNAVAILABLE' | 'INVALID_POSTAL_CODE'
type Input = { destinationPostalCode?: string; weightGrams: number; itemsValue: number; locale: Locale }
type Deps = { fetch?: typeof fetch; branches: { slug: string; name: string }[]; couriers: string[]; apiKey?: string; origin?: string }

const RATES_URL = 'https://api.biteship.com/v1/rates/couriers'
// shortcut: origin defaults to the Sunter branch (roastery) postal code; set BITESHIP_ORIGIN_POSTAL_CODE when the roastery address differs.
const DEFAULT_ORIGIN = '14350'

export const isPostalCode = (x: unknown): x is string => typeof x === 'string' && /^\d{5}$/.test(x)

export async function getShippingOptions(input: Input, deps: Deps): Promise<{ options: ShippingOption[]; courierError?: CourierError }> {
  const pickup: ShippingOption[] = deps.branches.map((b) => ({
    id: `pickup:${b.slug}`,
    kind: 'pickup',
    label: `${input.locale === 'id' ? 'Ambil di' : 'Pick up at'} ${b.name}`,
    price: 0,
    branchSlug: b.slug,
  }))
  if (!isPostalCode(input.destinationPostalCode)) return { options: pickup, courierError: 'INVALID_POSTAL_CODE' }

  const doFetch = deps.fetch ?? fetch
  const apiKey = deps.apiKey ?? process.env.BITESHIP_API_KEY
  if (!apiKey) return { options: pickup, courierError: 'UNAVAILABLE' }
  try {
    const res = await doFetch(RATES_URL, {
      method: 'POST',
      headers: { authorization: apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({
        origin_postal_code: Number(deps.origin || process.env.BITESHIP_ORIGIN_POSTAL_CODE || DEFAULT_ORIGIN),
        destination_postal_code: Number(input.destinationPostalCode),
        couriers: deps.couriers.join(','),
        items: [{ name: 'Best Batch order', value: input.itemsValue, weight: Math.max(1, Math.round(input.weightGrams)), quantity: 1 }],
      }),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as { success?: boolean; pricing?: Record<string, unknown>[] }
    if (!res.ok || !data.success || !Array.isArray(data.pricing)) return { options: pickup, courierError: 'UNAVAILABLE' }
    const courier: ShippingOption[] = data.pricing
      .filter((p) => typeof p.price === 'number' && typeof p.courier_code === 'string' && typeof p.courier_service_code === 'string')
      .map((p): ShippingOption => ({
        id: `courier:${p.courier_code}:${p.courier_service_code}`,
        kind: 'courier',
        courier: String(p.courier_code),
        service: String(p.courier_service_code),
        label: `${p.courier_name} ${p.courier_service_name}`,
        price: p.price as number,
        etd: typeof p.duration === 'string' ? p.duration : undefined,
      }))
      .sort((a, b) => a.price - b.price)
    return { options: [...courier, ...pickup] }
  } catch {
    return { options: pickup, courierError: 'UNAVAILABLE' }
  }
}

/** Re-fetch rates and find the chosen option; never trust a client-sent price. */
export async function resolveShippingOption(id: string, input: Input, deps: Deps): Promise<ShippingOption | null> {
  if (id.startsWith('pickup:')) {
    const slug = id.slice('pickup:'.length)
    const b = deps.branches.find((x) => x.slug === slug)
    return b ? { id, kind: 'pickup', label: b.name, price: 0, branchSlug: slug } : null
  }
  const { options } = await getShippingOptions(input, deps)
  return options.find((o) => o.id === id) ?? null
}
