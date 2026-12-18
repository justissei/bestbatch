// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Header } from '@/components/site/Header'
import en from '@/dictionaries/en.json'

vi.mock('next/navigation', () => ({ usePathname: () => '/en', useRouter: () => ({ push: vi.fn() }) }))
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

it('locks scroll on <html> while the menu is open, so the sticky header stays put', async () => {
  const root = createRoot(document.body.appendChild(document.createElement('div')))
  await act(async () => root.render(<Header locale="en" t={en.nav} />))
  const burger = document.querySelector<HTMLButtonElement>('button[aria-controls="mobile-nav"]')!
  await act(async () => burger.click())
  expect(document.documentElement.style.overflow).toBe('hidden')
  // Overflow on body would make body the scroll box and the sticky header would scroll away (mobile bug).
  expect(document.body.style.overflow).toBe('')
  await act(async () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
  expect(document.documentElement.style.overflow).toBe('')
  await act(async () => root.unmount())
})
