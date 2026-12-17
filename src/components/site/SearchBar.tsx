import type { Dict } from '@/lib/i18n'
import { Button } from './Button'
import s from '@/components/account/Account.module.css'

/** Plain GET form: works without JavaScript and keeps the query in the URL. */
export function SearchBar({ action, t, q }: { action: string; t: Dict['search']; q: string }) {
  return (
    <form action={action} method="get" role="search" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end', maxWidth: 720 }}>
      <div className={s.field} style={{ flex: '1 1 280px' }}>
        <label htmlFor="q">{t.label}</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder={t.placeholder} minLength={2} maxLength={80} autoComplete="off" />
      </div>
      <Button type="submit">{t.submit}</Button>
    </form>
  )
}
