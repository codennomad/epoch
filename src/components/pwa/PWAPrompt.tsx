import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { RefreshCw, Download, X } from 'lucide-react'

export function PWAPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  const [installPrompt, setInstallPrompt] = useState<Event | null>(null)
  const [showInstall, setShowInstall] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e)
      setShowInstall(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    const prompt = installPrompt as BeforeInstallPromptEvent
    prompt.prompt()
    await prompt.userChoice
    setInstallPrompt(null)
    setShowInstall(false)
  }

  if (!offlineReady && !needRefresh && !showInstall) return null

  return (
    <div className="fixed bottom-20 lg:bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs">
      {offlineReady && (
        <Toast
          icon={<Download size={14} />}
          message="App ready to work offline"
          onClose={() => setOfflineReady(false)}
        />
      )}
      {needRefresh && (
        <Toast
          icon={<RefreshCw size={14} />}
          message="New version available"
          action={{ label: 'Update', onClick: () => updateServiceWorker(true) }}
          onClose={() => setNeedRefresh(false)}
        />
      )}
      {showInstall && (
        <Toast
          icon={<Download size={14} />}
          message="Install Epoch app"
          action={{ label: 'Install', onClick: handleInstall }}
          onClose={() => setShowInstall(false)}
        />
      )}
    </div>
  )
}

function Toast({
  icon, message, action, onClose,
}: {
  icon: React.ReactNode
  message: string
  action?: { label: string; onClick: () => void }
  onClose: () => void
}) {
  return (
    <div className="glass-panel rounded-xl px-4 py-3 flex items-center gap-3 text-xs border border-white/10">
      <span className="text-indigo-400">{icon}</span>
      <span className="text-slate-300 flex-1">{message}</span>
      {action && (
        <button
          onClick={action.onClick}
          className="text-indigo-400 hover:text-indigo-300 font-semibold uppercase tracking-wide shrink-0"
        >
          {action.label}
        </button>
      )}
      <button onClick={onClose} className="text-slate-600 hover:text-slate-400 shrink-0">
        <X size={12} />
      </button>
    </div>
  )
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
