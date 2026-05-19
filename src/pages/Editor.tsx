import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Save, Eye, Edit3, ChevronLeft, Link2, Trash2 } from 'lucide-react'
import { useVault, categoryOptions } from '@/store/vault'
import { Button } from '@/components/ui/Button'
import { ConfidenceRing } from '@/components/note/ConfidenceRing'
import { computeConfidence, getHalfLifeLabel, CATEGORY_COLORS } from '@/lib/confidence'
import { renderMarkdown } from '@/lib/sanitize'
import type { DecayCategory, Note } from '@/types'

export function Editor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const vault = useVault((s) => s.vault)
  const addNote = useVault((s) => s.addNote)
  const updateNote = useVault((s) => s.updateNote)
  const deleteNote = useVault((s) => s.deleteNote)

  const isNew = id === 'new'
  const existing = !isNew ? vault?.notes.find((n) => n.id === id) : null

  const [title, setTitle] = useState(existing?.title ?? '')
  const [content, setContent] = useState(existing?.content ?? '')
  const [category, setCategory] = useState<DecayCategory>(
    existing?.category ?? vault?.settings.defaultCategory ?? 'tech',
  )
  const [tags, setTags] = useState(existing?.tags.join(', ') ?? '')
  const [initialConf, setInitialConf] = useState(existing?.initialConfidence ?? 100)
  const [evidenceFor, setEvidenceFor] = useState<string[]>(existing?.evidenceFor ?? [])
  const [evidenceAgainst, setEvidenceAgainst] = useState<string[]>(existing?.evidenceAgainst ?? [])
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)

  const previewNote: Note | null = existing
    ? { ...existing, title, content, category, tags: [], initialConfidence: initialConf }
    : null
  const conf = previewNote ? computeConfidence(previewNote) : initialConf
  const cats = categoryOptions()

  // Toggle evidence link
  const toggleEvidence = (noteId: string, type: 'for' | 'against') => {
    if (type === 'for') {
      setEvidenceFor((prev) =>
        prev.includes(noteId) ? prev.filter((x) => x !== noteId) : [...prev, noteId],
      )
    } else {
      setEvidenceAgainst((prev) =>
        prev.includes(noteId) ? prev.filter((x) => x !== noteId) : [...prev, noteId],
      )
    }
  }

  const handleSave = async () => {
    if (!title.trim()) return
    setSaving(true)
    const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean)
    try {
      if (isNew) {
        await addNote({ title, content, category, tags: tagList, initialConfidence: initialConf, evidenceFor, evidenceAgainst })
        navigate('/notes')
      } else if (id) {
        await updateNote(id, { title, content, category, tags: tagList, initialConfidence: initialConf, evidenceFor, evidenceAgainst })
        navigate('/notes')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!id || isNew) return
    if (!confirm('Delete this note permanently?')) return
    await deleteNote(id)
    navigate('/notes')
  }

  if (!isNew && !existing) {
    return <div className="text-slate-500 text-sm py-20 text-center">Note not found.</div>
  }

  const otherNotes = vault?.notes.filter((n) => n.id !== id) ?? []

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs text-slate-600 hover:text-white transition-colors cursor-none"
        >
          <ChevronLeft size={14} /> Back
        </button>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setPreview((p) => !p)}>
            {preview ? <Edit3 size={13} /> : <Eye size={13} />}
            {preview ? 'Edit' : 'Preview'}
          </Button>
          {!isNew && (
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Trash2 size={13} /> Delete
            </Button>
          )}
          <Button size="sm" onClick={handleSave} disabled={!title.trim() || saving}>
            <Save size={13} /> {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
        {/* Main editor */}
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Note title…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            className="w-full bg-transparent text-2xl font-bold text-white tracking-tight placeholder:text-slate-700 focus:outline-none border-b border-white/5 pb-4"
            style={{ fontFamily: 'Montserrat' }}
          />

          {preview ? (
            <div
              className="glass-panel-static rounded-xl p-6 min-h-[400px] md-content"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          ) : (
            <textarea
              placeholder="Write in Markdown…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={10_000}
              className="w-full min-h-[400px] bg-white/2 border border-white/6 rounded-xl p-5 text-sm text-slate-300 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/30 transition-colors resize-none font-mono leading-relaxed cursor-none"
            />
          )}

          {/* Evidence links */}
          {otherNotes.length > 0 && (
            <div className="glass-panel-static rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Link2 size={13} className="text-indigo-400" />
                <p className="text-xs font-semibold text-white uppercase tracking-widest">Evidence Links</p>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {otherNotes.map((n) => (
                  <div key={n.id} className="flex items-center justify-between gap-3 py-1">
                    <span className="text-xs text-slate-500 truncate flex-1">{n.title}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => toggleEvidence(n.id, 'for')}
                        className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider transition-colors cursor-none ${
                          evidenceFor.includes(n.id)
                            ? 'bg-green-500/15 text-green-400 border border-green-500/20'
                            : 'text-slate-700 border border-white/6 hover:text-green-400'
                        }`}
                      >
                        Supports
                      </button>
                      <button
                        onClick={() => toggleEvidence(n.id, 'against')}
                        className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider transition-colors cursor-none ${
                          evidenceAgainst.includes(n.id)
                            ? 'bg-red-500/15 text-red-400 border border-red-500/20'
                            : 'text-slate-700 border border-white/6 hover:text-red-400'
                        }`}
                      >
                        Contradicts
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar metadata */}
        <div className="space-y-4">
          {/* Confidence ring */}
          <div className="glass-panel rounded-2xl p-5 flex flex-col items-center gap-3">
            <ConfidenceRing value={conf} size={80} strokeWidth={5} />
            <div className="text-center">
              <p className="text-xs font-semibold text-white">Confidence</p>
              <p className="text-[10px] text-slate-600 mt-0.5">{getHalfLifeLabel(category)}</p>
            </div>
            <div className="w-full">
              <label className="text-[10px] text-slate-600 uppercase tracking-widest block mb-1.5">
                Initial Confidence: {initialConf}%
              </label>
              <input
                type="range" min={10} max={100} step={5}
                value={initialConf}
                onChange={(e) => setInitialConf(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-none"
              />
            </div>
          </div>

          {/* Category */}
          <div className="glass-panel-static rounded-xl p-4">
            <label className="text-[10px] text-slate-600 uppercase tracking-widest block mb-3">Category</label>
            <div className="grid grid-cols-2 gap-1.5">
              {cats.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setCategory(value)}
                  className={`px-2 py-2 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all cursor-none ${
                    category === value
                      ? 'text-white border'
                      : 'text-slate-600 border border-white/6 hover:text-slate-400'
                  }`}
                  style={category === value ? {
                    background: `${CATEGORY_COLORS[value]}20`,
                    borderColor: `${CATEGORY_COLORS[value]}40`,
                    color: CATEGORY_COLORS[value],
                  } : {}}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="glass-panel-static rounded-xl p-4">
            <label className="text-[10px] text-slate-600 uppercase tracking-widest block mb-2">Tags</label>
            <input
              type="text"
              placeholder="rust, algorithms, fp…"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full bg-white/3 border border-white/8 rounded-lg px-3 py-2 text-xs text-slate-300 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/30 cursor-none"
            />
            <p className="text-[10px] text-slate-700 mt-1.5">Comma-separated</p>
          </div>
        </div>
      </div>
    </div>
  )
}
