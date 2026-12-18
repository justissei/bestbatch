import type { Field } from 'payload'

type Base = { name: string; label: string; type: 'text' | 'textarea' | 'richText'; required?: boolean; admin?: Record<string, unknown>; access?: Record<string, unknown> }

/** Indonesian field with its optional English twin right under it, so one form edits both languages. */
export const bilingual = ({ name, label, ...rest }: Base): Field[] => [
  { ...rest, name, label: `${label} (Indonesian)` },
  {
    ...rest,
    name: `${name}En`,
    label: `${label} (English)`,
    required: false,
    admin: { ...rest.admin, description: 'Optional. Left empty, the English site shows the Indonesian text.' },
  },
] as Field[]
