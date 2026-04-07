export type Locale = 'en' | 'tr' | 'ru' | 'es' | 'zh'

export interface TranslationShape {
  app: {
    title: string
    subtitle: string
  }
  nav: {
    dashboard: string
    support: string
    policy: string
  }
  language: {
    label: string
  }
  calendar: {
    title: string
    subtitle: string
    alignmentWindows: string
    optimizationHours: string
    alignmentGap: string
    lunarPhase: string
  }
  support: {
    title: string
    subtitle: string
    ticketCta: string
    ticketHint: string
  }
  policy: {
    title: string
    subtitle: string
    localProcessing: string
  }
  pricing: {
    title: string
    core: string
    pro: string
    elite: string
    tagline: string
  }
}
