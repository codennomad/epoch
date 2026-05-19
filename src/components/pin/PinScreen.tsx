import { useState, useEffect, useRef } from 'react'
import { vaultExists } from '@/lib/storage'
import { recordFailedAttempt, getLockoutStatus, validatePinInput } from '@/lib/security'
import { useVault } from '@/store/vault'

export function PinScreen() {
  const [pin, setPin] = useState('')
  const [mode] = useState<'unlock' | 'setup'>(vaultExists() ? 'unlock' : 'setup')
  const [confirmPin, setConfirmPin] = useState('')
  const [step, setStep] = useState<'pin' | 'confirm'>(mode === 'setup' ? 'pin' : 'pin')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [lockout, setLockout] = useState<{ locked: boolean; remainingMs: number }>({ locked: false, remainingMs: 0 })
  const inputRef = useRef<HTMLInputElement>(null)
  const unlock = useVault((s) => s.unlock)
  const setup = useVault((s) => s.setup)

  useEffect(() => {
    inputRef.current?.focus()
    const status = getLockoutStatus()
    setLockout(status)
    if (status.locked) {
      const interval = setInterval(() => {
        const s = getLockoutStatus()
        setLockout(s)
        if (!s.locked) clearInterval(interval)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [])

  const handleSubmit = async () => {
    if (!validatePinInput(pin)) {
      setError('PIN must be 4–8 digits')
      setPin('')
      return
    }

    if (mode === 'setup') {
      if (step === 'pin') {
        setConfirmPin(pin)
        setStep('confirm')
        setPin('')
        setError('')
        return
      }
      if (pin !== confirmPin) {
        setError('PINs do not match')
        setPin('')
        setStep('pin')
        return
      }
      setLoading(true)
      try {
        await setup(pin)
      } catch (e) {
        setError(String(e))
        setLoading(false)
      }
      return
    }

    const { locked, remainingMs } = getLockoutStatus()
    if (locked) {
      setError(`Too many attempts. Wait ${Math.ceil(remainingMs / 1000)}s`)
      setPin('')
      return
    }

    setLoading(true)
    try {
      await unlock(pin)
    } catch {
      const result = recordFailedAttempt()
      if (result.locked) {
        setError(`Too many attempts. Locked for ${Math.ceil(result.waitMs / 1000)}s`)
        setLockout({ locked: true, remainingMs: result.waitMs })
      } else {
        setError('Incorrect PIN')
      }
      setPin('')
      setLoading(false)
    }
  }

  const dots = [0, 1, 2, 3, 4, 5, 6, 7].slice(0, Math.max(4, pin.length || 4))

  return (
    <div className="fixed inset-0 bg-[#050a14] flex items-center justify-center">
      {/* Ambient blobs */}
      <div className="liquid-blob animate-float-1 w-96 h-96 bg-indigo-600 -top-32 -left-32" />
      <div className="liquid-blob animate-float-2 w-80 h-80 bg-purple-700 -bottom-20 -right-20" />
      <div className="noise-overlay" />

      <div className="relative z-10 flex flex-col items-center gap-8 animate-fade-in">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl border-gradient glass-panel-static flex items-center justify-center">
            <span className="text-2xl font-bold gradient-text" style={{ fontFamily: 'Montserrat' }}>ε</span>
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: 'Montserrat' }}>
              Epoch
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === 'setup'
                ? step === 'confirm' ? 'Confirm your PIN' : 'Choose a PIN (4–8 digits)'
                : 'Enter PIN to unlock'}
            </p>
          </div>
        </div>

        {/* PIN dots */}
        <div className="flex gap-3">
          {dots.map((_, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full border border-white/20 transition-all duration-200"
              style={{
                background: i < pin.length ? '#6366f1' : 'transparent',
                boxShadow: i < pin.length ? '0 0 10px rgba(99,102,241,0.6)' : 'none',
              }}
            />
          ))}
        </div>

        {/* Hidden input */}
        <input
          ref={inputRef}
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={8}
          value={pin}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 8)
            setPin(v)
            setError('')
          }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
          className="sr-only"
          autoComplete="off"
          disabled={loading || lockout.locked}
        />

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map((k, i) => (
            <button
              key={i}
              disabled={loading || lockout.locked || k === ''}
              className="w-16 h-16 rounded-2xl glass-panel flex items-center justify-center text-lg font-semibold text-white transition-all duration-200 hover:bg-indigo-500/10 active:scale-95 cursor-none disabled:opacity-20"
              onClick={() => {
                if (k === '⌫') { setPin((p) => p.slice(0, -1)); return }
                if (k === '') return
                const next = String(pin) + String(k)
                if (next.length <= 8) setPin(next)
              }}
            >
              {k}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <p className="text-xs text-red-400 text-center animate-fade-in">{error}</p>
        )}
        {lockout.locked && (
          <p className="text-xs text-red-400 text-center">
            Locked: {Math.ceil(lockout.remainingMs / 1000)}s remaining
          </p>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={pin.length < 4 || loading || lockout.locked}
          className="w-full py-3 rounded-xl bg-indigo-500 text-white text-xs font-semibold uppercase tracking-widest transition-all duration-300 hover:bg-indigo-400 disabled:opacity-30 cursor-none hover:-translate-y-0.5"
        >
          {loading ? 'Unlocking…' : mode === 'setup' && step === 'pin' ? 'Next' : mode === 'setup' ? 'Create Vault' : 'Unlock'}
        </button>

        <p className="text-[10px] text-slate-700 text-center max-w-xs leading-relaxed">
          Zero-knowledge encryption. Your PIN never leaves this device.
          AES-256-GCM · PBKDF2 210k iterations
        </p>
      </div>
    </div>
  )
}
