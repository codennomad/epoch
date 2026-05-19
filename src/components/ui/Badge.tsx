import { clsx } from 'clsx'
import type { DecayCategory } from '@/types'
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@/lib/confidence'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  color?: string
}

export function Badge({ children, className, color }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border',
        className,
      )}
      style={color ? {
        background: `${color}15`,
        borderColor: `${color}30`,
        color,
      } : {
        background: 'rgba(255,255,255,0.04)',
        borderColor: 'rgba(255,255,255,0.1)',
        color: '#94a3b8',
      }}
    >
      {children}
    </span>
  )
}

export function CategoryBadge({ category }: { category: DecayCategory }) {
  const color = CATEGORY_COLORS[category]
  return (
    <Badge color={color}>
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: color }}
      />
      {CATEGORY_LABELS[category]}
    </Badge>
  )
}
