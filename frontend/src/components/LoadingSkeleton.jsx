export function LoadingSkeleton({ cards = 4, charts = true }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="kpi-grid">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="skeleton" style={{ height: 14, width: '55%' }} />
            <div className="skeleton" style={{ height: 32, width: '42%' }} />
            <div className="skeleton" style={{ height: 12, width: '78%' }} />
          </div>
        ))}
      </div>
      {charts && (
        <div className="grid-asymmetric">
          <div className="card">
            <div className="skeleton" style={{ height: 18, width: '45%', marginBottom: 14 }} />
            <div className="skeleton" style={{ height: 260, width: '100%' }} />
          </div>
          <div className="card">
            <div className="skeleton" style={{ height: 18, width: '50%', marginBottom: 14 }} />
            <div className="skeleton" style={{ height: 260, width: '100%' }} />
          </div>
        </div>
      )}
    </div>
  )
}
