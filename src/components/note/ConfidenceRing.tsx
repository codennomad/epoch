import { confidenceColor } from '@/lib/confidence'

interface ConfidenceRingProps {
  value: number
  size?: number
  strokeWidth?: number
  showLabel?: boolean
}

export function ConfidenceRing({
  value,
  size = 48,
  strokeWidth = 3,
  showLabel = true,
}: ConfidenceRingProps) {
  const r = (size - strokeWidth * 2) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, value))
  const dash = (pct / 100) * circ
  const color = confidenceColor(pct)

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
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
      {showLabel && (
        <span
          className="absolute text-[9px] font-bold tabular-nums"
          style={{ color }}
        >
          {Math.round(pct)}
        </span>
      )}
    </div>
  )
}
