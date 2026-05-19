import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, TrendingDown, CheckCircle, AlertTriangle, Brain } from 'lucide-react'
import { useVault } from '@/store/vault'
import { computeConfidence, confidenceColor, needsReview, sortByUrgency } from '@/lib/confidence'
import { NoteCard } from '@/components/note/NoteCard'
import { Button } from '@/components/ui/Button'

export function Home() {
  const vault = useVault((s) => s.vault)
  const deleteNote = useVault((s) => s.deleteNote)
  const notes = vault?.notes ?? []

  const stats = useMemo(() => {
    if (!notes.length) return { avg: 0, critical: 0, healthy: 0, total: 0 }
    const confs = notes.map(computeConfidence)
    const avg = confs.reduce((a, b) => a + b, 0) / confs.length
    const critical = notes.filter(needsReview).length
    const healthy = notes.filter((n) => computeConfidence(n) >= 80).length
    return { avg, critical, healthy, total: notes.length }
  }, [notes])

  const urgent = useMemo(() => sortByUrgency(notes).slice(0, 3), [notes])

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="section-label mb-3">01 Overview</p>
          <h1 className="text-3xl font-bold tracking-tight text-white" style={{ fontFamily: 'Montserrat' }}>
            Knowledge Base
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link to="/editor/new">
          <Button size="md">
            <Plus size={14} />
            New Note
          </Button>
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Notes',
            value: stats.total,
            icon: Brain,
            color: '#6366f1',
          },
          {
            label: 'Avg Confidence',
            value: `${Math.round(stats.avg)}%`,
            icon: TrendingDown,
            color: confidenceColor(stats.avg),
          },
          {
            label: 'Healthy',
            value: stats.healthy,
            icon: CheckCircle,
            color: '#22c55e',
          },
          {
            label: 'Need Review',
            value: stats.critical,
            icon: AlertTriangle,
            color: stats.critical > 0 ? '#ef4444' : '#22c55e',
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-slate-600 uppercase tracking-widest">{label}</p>
              <Icon size={14} style={{ color }} />
            </div>
            <p className="text-3xl font-bold tracking-tighter" style={{ color, fontFamily: 'Montserrat' }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Urgent reviews */}
      {urgent.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-5">
            <p className="section-label">02 Needs Review</p>
            <Link to="/review" className="text-[10px] text-slate-600 hover:text-indigo-400 uppercase tracking-widest transition-colors cursor-none">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {urgent.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={() => deleteNote(note.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {notes.length === 0 && (
        <div className="glass-panel rounded-2xl p-12 text-center border-gradient">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl glass-panel-static flex items-center justify-center border border-indigo-500/20">
            <Brain size={24} className="text-indigo-500" />
          </div>
          <h2 className="text-base font-semibold text-white mb-2" style={{ fontFamily: 'Montserrat' }}>
            Your knowledge base is empty
          </h2>
          <p className="text-sm text-slate-600 mb-6 max-w-xs mx-auto">
            Start adding notes. Each piece of knowledge will age with time — reminding you to review what matters.
          </p>
          <Link to="/editor/new">
            <Button>
              <Plus size={14} />
              Create first note
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}
