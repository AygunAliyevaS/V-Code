import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from '@/hooks/useTranslation'

export const Route = createFileRoute('/policy')({
  component: PolicyPage,
})

function PolicyPage() {
  const { t } = useTranslation()

  return (
    <main className="min-h-screen p-6" style={{ backgroundColor: '#111827', color: '#e5e7eb' }}>
      <div className="max-w-3xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">{t.policy.title}</h1>
          <p className="text-sm opacity-70 mt-1">{t.policy.subtitle}</p>
        </header>

        <section className="rounded-xl p-4 border" style={{ borderColor: '#374151', backgroundColor: '#1f2937' }}>
          <h2 className="text-sm font-semibold mb-2">Privacy</h2>
          <p className="text-sm opacity-80 leading-relaxed">{t.policy.localProcessing}</p>
        </section>

        <section className="rounded-xl p-4 border" style={{ borderColor: '#374151', backgroundColor: '#1f2937' }}>
          <h2 className="text-sm font-semibold mb-2">Terms of Use</h2>
          <p className="text-sm opacity-80 leading-relaxed">
            The platform provides chronobiology-informed guidance and planning tools. It is not a medical diagnosis service
            and should not replace professional medical advice.
          </p>
        </section>

        <Link to="/" className="text-sm underline opacity-80">
          {t.nav.dashboard}
        </Link>
      </div>
    </main>
  )
}
