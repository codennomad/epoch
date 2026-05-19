import type { DecayCategory, Note } from '@/types'

const HALF_LIVES: Record<DecayCategory, number> = {
  tech: 180,
  finance: 90,
  science: 365,
  principles: 1095,
  philosophy: 1825,
  personal: Infinity,
}

export const CATEGORY_LABELS: Record<DecayCategory, string> = {
  tech: 'Technology',
  finance: 'Finance',
  science: 'Science',
  principles: 'Principles',
  philosophy: 'Philosophy',
  personal: 'Personal',
}

export const CATEGORY_COLORS: Record<DecayCategory, string> = {
  tech: '#6366f1',
  finance: '#22c55e',
  science: '#06b6d4',
  principles: '#a855f7',
  philosophy: '#f97316',
  personal: '#ec4899',
}

function daysSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 86_400_000
}

export function computeConfidence(note: Note): number {
  const halfLife = HALF_LIVES[note.category]
  if (!isFinite(halfLife)) return note.initialConfidence

  const days = daysSince(note.reviewedAt)
  const lambda = Math.LN2 / halfLife
  const conf = note.initialConfidence * Math.exp(-lambda * days)
  return Math.max(0, Math.min(100, conf))
}

export function confidenceColor(pct: number): string {
  if (pct >= 80) return '#22c55e'
  if (pct >= 60) return '#84cc16'
  if (pct >= 40) return '#eab308'
  if (pct >= 20) return '#f97316'
  return '#ef4444'
}

export function confidenceLabel(pct: number): string {
  if (pct >= 80) return 'High'
  if (pct >= 60) return 'Good'
  if (pct >= 40) return 'Fading'
  if (pct >= 20) return 'Low'
  return 'Critical'
}

export function daysUntilThreshold(note: Note, threshold = 50): number {
  const halfLife = HALF_LIVES[note.category]
  if (!isFinite(halfLife)) return Infinity
  const current = computeConfidence(note)
  if (current <= threshold) return 0
  const lambda = Math.LN2 / halfLife
  return Math.max(0, Math.log(current / threshold) / lambda)
}

export function needsReview(note: Note): boolean {
  return computeConfidence(note) < 50
}

export function sortByUrgency(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => computeConfidence(a) - computeConfidence(b))
}

export function getHalfLifeLabel(category: DecayCategory): string {
  const days = HALF_LIVES[category]
  if (!isFinite(days)) return 'Never decays'
  if (days < 180) return `${days}d half-life`
  if (days < 365) return `${Math.round(days / 30)}mo half-life`
  return `${Math.round(days / 365)}yr half-life`
}
