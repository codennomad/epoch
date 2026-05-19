import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, Clock, RefreshCw } from 'lucide-react'
import { useVault } from '@/store/vault'
import { computeConfidence, confidenceColor, confidenceLabel, sortByUrgency, CATEGORY_LABELS } from '@/lib/confidence'
import { ConfidenceRing } from '@/components/note/ConfidenceRing'
import { Button } from '@/components/ui/Button'
import { CategoryBadge } from '@/components/ui/Badge'

export function Review() {
  const vault = useVault((s) => s.vault)
  const reviewNote = useVault((s) => s.reviewNote)
  const notes = vault?.notes ?? []

  const queue = useMemo(() => sortByUrgency(notes), [notes])
  const critical = queue.filter((n) => computeConfidence(n) < 50)
  const watch = queue.filter((n) => {
    const c = computeConfidence(n)
    return c >= 50 && c < 75
  })

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <p className="section-label mb-3">04 Review</p>
        <h1 className="text-3xl font-bold tracking-tight text-white" style={{ fontFamily: 'Montserrat' }}>
          Review Queue
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Reviewing a note resets its confidence to 100% and restarts the decay clock.
        </p>
      </div>

      {/* Critical section */}
      {critical.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-2 text-red-400">
              <Clock size={13} />
              <span className="text-xs font-semibold uppercase tracking-widest">Critical</span>
            </div>
            <span className="text-[10px] text-slate-700">{critical.length} notes below 50%</span>
          </div>
          <div className="space-y-3">
            {critical.map((note) => {
              const conf = computeConfidence(note)
              const color = confidenceColor(conf)
              return (
                <div key={note.id} className="glass-panel rounded-xl p-4 flex items-center gap-4">
                  <ConfidenceRing value={conf} size={48} strokeWidth={3} />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/editor/${note.id}`}
                      className="text-sm font-semibold text-white hover:text-indigo-400 transition-colors cursor-none"
                    >
                      {note.title}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      <CategoryBadge category={note.category} />
                      <span className="text-[10px]" style={{ color }}>{confidenceLabel(conf)}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 truncate">
                      Last reviewed: {new Date(note.reviewedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => reviewNote(note.id)}>
                    <RefreshCw size={12} /> Confirm
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Watch section */}
      {watch.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-2 text-yellow-400">
              <Clock size={13} />
              <span className="text-xs font-semibold uppercase tracking-widest">Watch</span>
            </div>
            <span className="text-[10px] text-slate-700">{watch.length} notes 50–75%</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {watch.map((note) => {
              const conf = computeConfidence(note)
              const color = confidenceColor(conf)
              return (
                <div key={note.id} className="glass-panel rounded-xl p-4 flex items-center gap-3">
                  <ConfidenceRing value={conf} size={40} strokeWidth={2.5} />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/editor/${note.id}`}
                      className="text-xs font-semibold text-white hover:text-indigo-400 transition-colors cursor-none block truncate"
                    >
                      {note.title}
                    </Link>
                    <span className="text-[10px]" style={{ color }}>{CATEGORY_LABELS[note.category]}</span>
                  </div>
                  <button
                    onClick={() => reviewNote(note.id)}
                    className="p-2 rounded-lg text-slate-600 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-none"
                    title="Mark reviewed"
                  >
                    <CheckCircle size={14} />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* All good */}
      {critical.length === 0 && watch.length === 0 && (
        <div className="glass-panel rounded-2xl p-12 text-center border-gradient">
          <CheckCircle size={32} className="mx-auto mb-4 text-green-400" />
          <h2 className="text-base font-semibold text-white mb-2" style={{ fontFamily: 'Montserrat' }}>
            All knowledge is fresh
          </h2>
          <p className="text-sm text-slate-600">
            {notes.length === 0
              ? 'No notes yet. Add knowledge to start tracking.'
              : 'All notes have confidence above 75%. Come back later.'}
          </p>
        </div>
      )}
    </div>
  )
}
