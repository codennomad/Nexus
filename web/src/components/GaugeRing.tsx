interface Props {
  value: number       // 0–100
  size?: number
  stroke?: number
  color?: string
  bg?: string
  label?: string
  sublabel?: string
  glow?: boolean
}

export default function GaugeRing({
  value,
  size = 120,
  stroke = 10,
  color = '#38bdf8',
  bg = 'rgba(255,255,255,0.06)',
  label,
  sublabel,
  glow = true,
}: Props) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(100, Math.max(0, value))
  const dash = (pct / 100) * circ

  // Status color override
  const effectiveColor = pct >= 85 ? '#f87171' : pct >= 65 ? '#fbbf24' : color

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={bg} strokeWidth={stroke}
          strokeLinecap="round"
        />
        {/* Value arc */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={effectiveColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{
            transition: 'stroke-dasharray 700ms cubic-bezier(0.23,1,0.32,1)',
            filter: glow ? `drop-shadow(0 0 6px ${effectiveColor}88)` : undefined,
          }}
        />
      </svg>

      {/* Center label */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 2,
      }}>
        {label !== undefined && (
          <span style={{
            fontFamily: "'Space Grotesk',sans-serif",
            fontSize: size * 0.2, fontWeight: 700,
            color: effectiveColor, lineHeight: 1,
          }}>
            {label}
          </span>
        )}
        {sublabel && (
          <span style={{ fontSize: size * 0.1, color: '#64748b', fontWeight: 500 }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  )
}
