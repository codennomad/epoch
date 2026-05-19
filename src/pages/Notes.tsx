import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useVault } from '@/store/vault'
import { NoteCard } from '@/components/note/NoteCard'
import { Button } from '@/components/ui/Button'
import { computeConfidence } from '@/lib/confidence'
import type { DecayCategory } from '@/types'

const CATS: { value: DecayCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'tech', label: 'Tech' },
  { value: 'science', label: 'Science' },
  { value: 'finance', label: 'Finance' },
  { value: 'principles', label: 'Principles' },
  { value: 'philosophy', label: 'Philosophy' },
  { value: 'personal', label: 'Personal' },
]

type SortMode = 'newest' | 'confidence' | 'oldest'

export function Notes() {
  const vault = useVault((s) => s.vault)
  const deleteNote = useVault((s) => s.deleteNote)
  const notes = vault?.notes ?? []

  const [search, setSearch] = useState('')
  const [cat, setCat] = useState<DecayCategory | 'all'>('all')
  const [sort, setSort] = useState<SortMode>('newest')

  const filtered = useMemo(() => {
    let list = [...notes]
    if (cat !== 'all') list = list.filter((n) => n.category === cat)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q)),
      )
    }
    if (sort === 'newest') list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    if (sort === 'oldest') list.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    if (sort === 'confidence') list.sort((a, b) => computeConfidence(a) - computeConfidence(b))
    return list
  }, [notes, cat, search, sort])

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-label mb-3">02 Library</p>
          <h1 className="text-3xl font-bold tracking-tight text-white" style={{ fontFamily: 'Montserrat' }}>
            All Notes
          </h1>
        </div>
        <Link to="/editor/new">
          <Button size="md"><Plus size={14} /> New Note</Button>
        </Link>
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            type="text"
            placeholder="Search notes, tags…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/3 border border-white/8 rounded-xl text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/50 transition-colors cursor-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={13} className="text-slate-600" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="bg-white/3 border border-white/8 rounded-xl text-xs text-slate-400 px-3 py-2.5 focus:outline-none cursor-none"
          >
            <option value="newest">Newest</option>
            <option value="confidence">Most Critical</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        {CATS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setCat(value)}
            className={`px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-all duration-200 cursor-none ${
              cat === value
                ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25'
                : 'text-slate-600 border border-white/6 hover:border-white/12 hover:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Notes grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-600">
          {notes.length === 0 ? (
            <p className="text-sm">No notes yet. <Link to="/editor/new" className="text-indigo-400 hover:underline cursor-none">Create one →</Link></p>
          ) : (
            <p className="text-sm">No notes match this filter.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onDelete={() => deleteNote(note.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
