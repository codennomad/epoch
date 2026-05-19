export type DecayCategory =
  | 'tech'
  | 'science'
  | 'finance'
  | 'principles'
  | 'philosophy'
  | 'personal'

export interface Note {
  id: string
  title: string
  content: string
  category: DecayCategory
  tags: string[]
  initialConfidence: number
  createdAt: string
  updatedAt: string
  reviewedAt: string
  evidenceFor: string[]
  evidenceAgainst: string[]
}

export interface EpochVault {
  notes: Note[]
  settings: {
    autoLockMinutes: number
    defaultCategory: DecayCategory
  }
}

export interface VaultMeta {
  salt: string
  iv: string
  ct: string
}

export interface GraphNode {
  id: string
  title: string
  confidence: number
  category: DecayCategory
  x?: number
  y?: number
  vx?: number
  vy?: number
  fx?: number | null
  fy?: number | null
}

export interface GraphLink {
  source: string | GraphNode
  target: string | GraphNode
  type: 'supports' | 'contradicts'
}
