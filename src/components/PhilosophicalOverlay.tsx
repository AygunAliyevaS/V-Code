interface PhilosophicalOverlayProps {
  visible: boolean
  primaryMessage: string
  secondaryMessage: string
  dismiss: () => void
}

export function PhilosophicalOverlay({
  visible,
  primaryMessage,
  secondaryMessage,
  dismiss,
}: PhilosophicalOverlayProps) {
  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundColor: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(8px)',
        animation: 'fadeIn 1.2s ease forwards',
      }}
    >
      <div
        className="max-w-lg mx-auto px-8 py-12 text-center space-y-6"
        style={{ animation: 'slideUp 1s ease forwards' }}
      >
        {/* Decorative element */}
        <div className="flex justify-center mb-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl"
            style={{
              backgroundColor: 'rgba(129,140,248,0.1)',
              border: '1px solid rgba(129,140,248,0.3)',
            }}
          >
            ◎
          </div>
        </div>

        {/* Primary message */}
        <blockquote
          className="text-2xl font-light leading-relaxed"
          style={{ color: '#e9d5ff', fontStyle: 'italic' }}
        >
          "{primaryMessage}"
        </blockquote>

        {/* Secondary message */}
        {secondaryMessage && (
          <p className="text-sm leading-relaxed" style={{ color: '#a78bfa', opacity: 0.8 }}>
            {secondaryMessage}
          </p>
        )}

        {/* V-CODE attribution */}
        <div
          className="text-xs tracking-widest uppercase opacity-40"
          style={{ color: '#e9d5ff' }}
        >
          V-CODE · Moment {new Date().toLocaleTimeString()}
        </div>

        {/* Dismiss button */}
        <button
          onClick={dismiss}
          className="mt-6 px-8 py-3 rounded-full text-sm font-medium transition-all"
          style={{
            backgroundColor: 'rgba(129,140,248,0.15)',
            border: '1px solid rgba(129,140,248,0.4)',
            color: '#c4b5fd',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(129,140,248,0.3)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(129,140,248,0.15)'
          }}
        >
          I am present
        </button>
      </div>
    </div>
  )
}
