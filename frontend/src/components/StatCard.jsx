export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = '#00e5ff',
  badge,
  glow = false,
}) {
  return (
    <div
      className={`card card-hover ${glow ? 'card-active-glow' : ''}`}
      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          {title}
        </span>
        {Icon && (
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: `linear-gradient(135deg, ${accent}28, rgba(139, 92, 246, 0.16))`,
              border: `1px solid ${accent}48`,
              color: accent,
              display: 'grid',
              placeItems: 'center',
              boxShadow: `0 0 18px ${accent}30`,
            }}
          >
            <Icon size={19} />
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <span
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.82rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
          }}
        >
          {value}
        </span>
        {badge}
      </div>
      {subtitle && (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{subtitle}</span>
      )}
    </div>
  )
}
