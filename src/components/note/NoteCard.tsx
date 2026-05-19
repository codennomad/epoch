import { useNavigate } from 'react-router-dom'
import { Link2, Trash2, RotateCcw } from 'lucide-react'
import { ConfidenceRing } from './ConfidenceRing'
import { CategoryBadge } from '@/components/ui/Badge'
import { confidenceLabel, confidenceColor, computeConfidence, daysUntilThreshold } from '@/lib/confidence'
import { useVault } from '@/store/vault'
import type { Note } from '@/types'

interface NoteCardProps {
  note: Note
  onDelete?: () => void
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const navigate = useNavigate()
  const reviewNote = useVault((s) => s.reviewNote)
  const conf = computeConfidence(note)
  const color = confidenceColor(conf)
  const daysLeft = daysUntilThreshold(note)
  const evidenceCount = note.evidenceFor.length + note.evidenceAgainst.length

  return (
    <div
      className="glass-panel rounded-2xl p-5 cursor-none group"
      onClick={() => navigate(`/editor/${note.id}`)}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white tracking-tight truncate mb-1.5">
            {note.title}
          </h3>
          <CategoryBadge category={note.category} />
        </div>
        <ConfidenceRing value={conf} size={44} strokeWidth={3} />
      </div>

      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
        {note.content.replace(/[#*`>_~\[\]]/g, '').slice(0, 160)}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color }}>
            {confidenceLabel(conf)}
          </span>
          {isFinite(daysLeft) && daysLeft < 30 && (
            <span className="text-[10px] text-slate-600">
              {daysLeft < 1 ? 'Review now' : `~${Math.round(daysLeft)}d left`}
            </span>
          )}
        </div>

        <div
          className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          {evidenceCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-slate-600 mr-2">
              <Link2 size={10} /> {evidenceCount}
            </span>
          )}
          <button
            className="p-1.5 text-slate-600 hover:text-[#6366f1] transition-colors cursor-none"
            title="Mark as reviewed"
            onClick={() => reviewNote(note.id)}
          >
            <RotateCcw size={12} />
          </button>
          {onDelete && (
            <button
              className="p-1.5 text-slate-600 hover:text-red-400 transition-colors cursor-none"
              title="Delete note"
              onClick={onDelete}
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>

      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-white/5">
          {note.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="text-[10px] text-slate-600 bg-white/3 px-2 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
