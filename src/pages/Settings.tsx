import { useState } from 'react'
import { Download, Trash2, Lock, Shield } from 'lucide-react'
import { useVault } from '@/store/vault'
import { reencryptVault, exportPlain, destroyVault } from '@/lib/storage'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { validatePinInput } from '@/lib/security'

export function Settings() {
  const vault = useVault((s) => s.vault)
  const lock = useVault((s) => s.lock)
  const updateSettings = useVault((s) => s.updateSettings)
  const [pinModal, setPinModal] = useState(false)
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [pinLoading, setPinLoading] = useState(false)
  const [exportModal, setExportModal] = useState(false)

  const handleExport = () => {
    if (!vault) return
    const data = exportPlain(vault)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `epoch-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setExportModal(false)
  }

  const handleChangePin = async () => {
    if (!validatePinInput(newPin)) { setPinError('PIN must be 4–8 digits'); return }
    if (newPin !== confirmPin) { setPinError('PINs do not match'); return }
    if (!vault) return
    setPinLoading(true)
    try {
      await reencryptVault(newPin, vault)
      setPinModal(false)
      setNewPin('')
      setConfirmPin('')
      setPinError('')
      lock()
    } catch (e) {
      setPinError(String(e))
    } finally {
      setPinLoading(false)
    }
  }

  const handleDestroy = () => {
    if (!confirm('This will permanently delete all notes. This cannot be undone.')) return
    destroyVault()
    window.location.reload()
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-lg">
      <div>
        <p className="section-label mb-3">05 Settings</p>
        <h1 className="text-3xl font-bold tracking-tight text-white" style={{ fontFamily: 'Montserrat' }}>Settings</h1>
      </div>

      {/* Auto-lock */}
      <div className="glass-panel-static rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Lock size={14} className="text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Auto-lock</h2>
        </div>
        <div>
          <label className="text-[10px] text-slate-600 uppercase tracking-widest block mb-2">
            Lock after {vault?.settings.autoLockMinutes ?? 5} minutes of inactivity
          </label>
          <input
            type="range" min={1} max={60} step={1}
            value={vault?.settings.autoLockMinutes ?? 5}
            onChange={(e) => updateSettings({ autoLockMinutes: Number(e.target.value) })}
            className="w-full accent-indigo-500 cursor-none"
          />
          <div className="flex justify-between text-[10px] text-slate-700 mt-1">
            <span>1 min</span><span>60 min</span>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="glass-panel-static rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Shield size={14} className="text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Security</h2>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-white/5">
            <div>
              <p className="text-xs text-white">Encryption</p>
              <p className="text-[10px] text-slate-600">AES-256-GCM · PBKDF2 210,000 iterations</p>
            </div>
            <span className="text-[10px] text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded">Active</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-white/5">
            <div>
              <p className="text-xs text-white">HMAC Integrity</p>
              <p className="text-[10px] text-slate-600">Detects storage tampering</p>
            </div>
            <span className="text-[10px] text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded">Active</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <div>
              <p className="text-xs text-white">Brute-force protection</p>
              <p className="text-[10px] text-slate-600">Exponential lockout after 5 failed attempts</p>
            </div>
            <span className="text-[10px] text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded">Active</span>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setPinModal(true)}>
          <Lock size={13} /> Change PIN
        </Button>
      </div>

      {/* Export */}
      <div className="glass-panel-static rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Download size={14} className="text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Export</h2>
        </div>
        <p className="text-xs text-slate-600 mb-4">
          Export all notes as plaintext JSON. The file will contain unencrypted data — store it securely.
        </p>
        <Button variant="outline" size="sm" onClick={() => setExportModal(true)}>
          <Download size={13} /> Export vault
        </Button>
      </div>

      {/* Danger zone */}
      <div className="glass-panel-static rounded-2xl p-6 border border-red-500/10">
        <div className="flex items-center gap-2 mb-4">
          <Trash2 size={14} className="text-red-400" />
          <h2 className="text-sm font-semibold text-red-400">Danger Zone</h2>
        </div>
        <p className="text-xs text-slate-600 mb-4">
          Permanently delete the vault and all notes. This cannot be undone.
        </p>
        <Button variant="danger" size="sm" onClick={handleDestroy}>
          <Trash2 size={13} /> Destroy vault
        </Button>
      </div>

      {/* Change PIN modal */}
      <Modal open={pinModal} onClose={() => { setPinModal(false); setNewPin(''); setConfirmPin(''); setPinError('') }} title="Change PIN">
        <div className="space-y-4">
          <div>
            <label className="text-[10px] text-slate-600 uppercase tracking-widest block mb-1.5">New PIN (4–8 digits)</label>
            <input
              type="password" inputMode="numeric" pattern="[0-9]*" maxLength={8}
              value={newPin}
              onChange={(e) => { setNewPin(e.target.value.replace(/\D/g, '').slice(0, 8)); setPinError('') }}
              className="w-full bg-white/3 border border-white/8 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/40 cursor-none"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-600 uppercase tracking-widest block mb-1.5">Confirm PIN</label>
            <input
              type="password" inputMode="numeric" pattern="[0-9]*" maxLength={8}
              value={confirmPin}
              onChange={(e) => { setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 8)); setPinError('') }}
              className="w-full bg-white/3 border border-white/8 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/40 cursor-none"
              autoComplete="new-password"
            />
          </div>
          {pinError && <p className="text-xs text-red-400">{pinError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setPinModal(false)}>Cancel</Button>
            <Button size="sm" onClick={handleChangePin} disabled={newPin.length < 4 || pinLoading}>
              {pinLoading ? 'Changing…' : 'Change PIN'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Export confirm modal */}
      <Modal open={exportModal} onClose={() => setExportModal(false)} title="Export Vault">
        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            This exports all notes as unencrypted JSON. Anyone with this file can read your notes.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setExportModal(false)}>Cancel</Button>
            <Button size="sm" onClick={handleExport}>
              <Download size={13} /> Download JSON
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
