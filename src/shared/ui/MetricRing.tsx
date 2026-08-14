interface MetricRingProps {
  value: number // 0..100
  size?: number
  strokeWidth?: number
  color?: string
  label?: string
  showValue?: boolean
}

/** Circular progress ring (ported from Epoch's ConfidenceRing) — goals, budgets. */
export function MetricRing({
  value,
  size = 56,
  strokeWidth = 4,
  color = 'var(--color-accent)',
  label,
  showValue = true,
}: MetricRingProps) {
  const r = (size - strokeWidth * 2) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, value))
  const dash = (pct / 100) * circ

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1), stroke 0.8s' }}
        />
      </svg>
      {showValue && (
        <span className="num absolute text-[11px] font-bold" style={{ color }}>
          {label ?? `${Math.round(pct)}%`}
        </span>
      )}
    </div>
  )
}
