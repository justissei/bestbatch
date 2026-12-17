import type { Locale } from '@/lib/i18n'
import type { FooterBranch, FooterContact } from '@/components/site/Footer'

// Filled from Payload in Task 2+.
export async function getSiteChrome(_locale: Locale): Promise<{ branches: FooterBranch[]; contact: FooterContact }> {
  return { branches: [], contact: {} }
}
