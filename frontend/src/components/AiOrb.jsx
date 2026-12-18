import { Sparkles } from 'lucide-react'

export default function AiOrb({ size = 'md', icon = true }) {
  const iconSize = size === 'lg' ? 38 : size === 'sm' ? 16 : 24
  return (
    <div className={`ai-orb-wrap ai-orb-wrap--${size}`} aria-hidden="true">
      <div className="ai-orb-halo" />
      <div className="ai-orb-ring" />
      <div className="ai-orb-core">
        {icon && <Sparkles size={iconSize} className="icon-float" />}
      </div>
    </div>
  )
}
