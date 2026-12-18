export default function PageHeader({ title, subtitle, actions, badge }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        marginBottom: 22,
      }}
    >
      <div>
        {badge && <div style={{ marginBottom: 8 }}>{badge}</div>}
        <h1 className="gradient-text" style={{ fontSize: '1.75rem', fontWeight: 800 }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  )
}
