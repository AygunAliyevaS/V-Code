import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from '@/hooks/useTranslation'

export const Route = createFileRoute('/support')({
  component: SupportPage,
})

function SupportPage() {
  const { t } = useTranslation()

  return (
    <main className="min-h-screen p-6" style={{ backgroundColor: '#0f172a', color: '#e2e8f0' }}>
      <div className="max-w-3xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">{t.support.title}</h1>
          <p className="text-sm opacity-70 mt-1">{t.support.subtitle}</p>
        </header>

        <section className="rounded-xl p-4 border" style={{ borderColor: '#334155', backgroundColor: '#1e293b' }}>
          <h2 className="text-sm font-semibold mb-2">Knowledge Base</h2>
          <p className="text-sm opacity-80 leading-relaxed">
            Chronobiology guidance in V-CODE focuses on melatonin and cortisol timing windows. Analytical work is strongest
            around AH 8.5-10, while cardiac load is minimized by reducing high-stress tasks in AH 0-7.
          </p>
        </section>

        <section className="rounded-xl p-4 border" style={{ borderColor: '#334155', backgroundColor: '#1e293b' }}>
          <h2 className="text-sm font-semibold mb-2">Ticketing</h2>
          <button className="px-3 py-2 rounded text-sm font-medium" style={{ backgroundColor: '#22d3ee', color: '#082f49' }}>
            {t.support.ticketCta}
          </button>
          <p className="text-xs opacity-70 mt-2">{t.support.ticketHint}</p>
        </section>

        <Link to="/" className="text-sm underline opacity-80">
          {t.nav.dashboard}
        </Link>
      </div>
    </main>
  )
}
