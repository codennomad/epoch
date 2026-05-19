import { create } from 'zustand'
import { nanoid } from 'nanoid'
import { openVault, saveVault, initVault } from '@/lib/storage'
import { clearAttempts } from '@/lib/security'
import { sanitizeTitle, sanitizeText, sanitizeTags } from '@/lib/security'
import type { EpochVault, Note, DecayCategory } from '@/types'

interface VaultState {
  locked: boolean
  key: CryptoKey | null
  hmacKey: CryptoKey | null
  vault: EpochVault | null
  lastActivity: number
  unlock: (pin: string) => Promise<void>
  setup: (pin: string) => Promise<void>
  lock: () => void
  addNote: (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'reviewedAt'>) => Promise<void>
  updateNote: (id: string, data: Partial<Omit<Note, 'id' | 'createdAt'>>) => Promise<void>
  deleteNote: (id: string) => Promise<void>
  reviewNote: (id: string) => Promise<void>
  updateSettings: (s: Partial<EpochVault['settings']>) => Promise<void>
  touchActivity: () => void
}

export const useVault = create<VaultState>((set, get) => ({
  locked: true,
  key: null,
  hmacKey: null,
  vault: null,
  lastActivity: Date.now(),

  unlock: async (pin) => {
    const { key, vault, hmacKey } = await openVault(pin)
    clearAttempts()
    set({ locked: false, key, hmacKey, vault, lastActivity: Date.now() })
  },

  setup: async (pin) => {
    const key = await initVault(pin)
    const { key: k2, vault, hmacKey } = await openVault(pin)
    void k2
    clearAttempts()
    set({ locked: false, key, hmacKey, vault, lastActivity: Date.now() })
  },

  lock: () => set({ locked: true, key: null, hmacKey: null, vault: null }),

  addNote: async (data) => {
    const { key, hmacKey, vault } = get()
    if (!key || !hmacKey || !vault) return
    const now = new Date().toISOString()
    const note: Note = {
      ...data,
      id: nanoid(),
      title: sanitizeTitle(data.title),
      content: sanitizeText(data.content),
      tags: sanitizeTags(data.tags),
      createdAt: now,
      updatedAt: now,
      reviewedAt: now,
    }
    const updated = { ...vault, notes: [note, ...vault.notes] }
    await saveVault(key, hmacKey, updated)
    set({ vault: updated, lastActivity: Date.now() })
  },

  updateNote: async (id, data) => {
    const { key, hmacKey, vault } = get()
    if (!key || !hmacKey || !vault) return
    const now = new Date().toISOString()
    const notes = vault.notes.map((n) =>
      n.id === id
        ? {
            ...n,
            ...data,
            title: data.title ? sanitizeTitle(data.title) : n.title,
            content: data.content !== undefined ? sanitizeText(data.content) : n.content,
            tags: data.tags ? sanitizeTags(data.tags) : n.tags,
            updatedAt: now,
          }
        : n,
    )
    const updated = { ...vault, notes }
    await saveVault(key, hmacKey, updated)
    set({ vault: updated, lastActivity: Date.now() })
  },

  deleteNote: async (id) => {
    const { key, hmacKey, vault } = get()
    if (!key || !hmacKey || !vault) return
    const notes = vault.notes.filter((n) => n.id !== id)
    const updated = { ...vault, notes }
    await saveVault(key, hmacKey, updated)
    set({ vault: updated, lastActivity: Date.now() })
  },

  reviewNote: async (id) => {
    const { key, hmacKey, vault } = get()
    if (!key || !hmacKey || !vault) return
    const notes = vault.notes.map((n) =>
      n.id === id
        ? { ...n, reviewedAt: new Date().toISOString(), initialConfidence: 100 }
        : n,
    )
    const updated = { ...vault, notes }
    await saveVault(key, hmacKey, updated)
    set({ vault: updated, lastActivity: Date.now() })
  },

  updateSettings: async (s) => {
    const { key, hmacKey, vault } = get()
    if (!key || !hmacKey || !vault) return
    const updated = { ...vault, settings: { ...vault.settings, ...s } }
    await saveVault(key, hmacKey, updated)
    set({ vault: updated })
  },

  touchActivity: () => set({ lastActivity: Date.now() }),
}))

export function categoryOptions(): { value: DecayCategory; label: string }[] {
  return [
    { value: 'tech', label: 'Technology' },
    { value: 'science', label: 'Science' },
    { value: 'finance', label: 'Finance' },
    { value: 'principles', label: 'Principles' },
    { value: 'philosophy', label: 'Philosophy' },
    { value: 'personal', label: 'Personal' },
  ]
}
