import type { Locale } from '@/i18n/types'
import type { ThemeTokens } from '@/hooks/useVClock'

interface LanguageSwitcherProps {
  locale: Locale
  onChange: (locale: Locale) => void
  theme: ThemeTokens
  label: string
}

const OPTIONS: { value: Locale; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'tr', label: 'TR' },
  { value: 'ru', label: 'RU' },
  { value: 'es', label: 'ES' },
  { value: 'zh', label: 'ZH' },
]

export function LanguageSwitcher({ locale, onChange, theme, label }: LanguageSwitcherProps) {
  return (
    <label className="flex items-center gap-2 text-xs" style={{ color: theme.text }}>
      <span className="opacity-60">{label}</span>
      <select
        value={locale}
        onChange={(e) => onChange(e.target.value as Locale)}
        className="rounded px-2 py-1 outline-none"
        style={{
          backgroundColor: theme.bg,
          color: theme.text,
          border: `1px solid ${theme.border}`,
        }}
      >
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
