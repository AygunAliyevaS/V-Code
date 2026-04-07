import { useEffect, useMemo, useState } from 'react'
import en from '@/i18n/translations/en.json'
import tr from '@/i18n/translations/tr.json'
import ru from '@/i18n/translations/ru.json'
import es from '@/i18n/translations/es.json'
import zh from '@/i18n/translations/zh.json'
import type { Locale, TranslationShape } from '@/i18n/types'

const STORAGE_KEY = 'vcode-locale'

const TRANSLATIONS: Record<Locale, TranslationShape> = {
  en,
  tr,
  ru,
  es,
  zh,
}

function isLocale(value: string): value is Locale {
  return value === 'en' || value === 'tr' || value === 'ru' || value === 'es' || value === 'zh'
}

export function useTranslation() {
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window === 'undefined') return 'en'
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored && isLocale(stored) ? stored : 'en'
  })

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, locale)
    document.documentElement.lang = locale
  }, [locale])

  const t = useMemo(() => TRANSLATIONS[locale], [locale])

  return {
    locale,
    setLocale,
    t,
    locales: Object.keys(TRANSLATIONS) as Locale[],
  }
}
