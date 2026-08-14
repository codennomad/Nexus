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
    <div className="fixed bottom-24 right-4 z-50 flex max-w-xs flex-col gap-2 lg:bottom-4">
      {offlineReady && (
        <Toast
          icon={<Download size={14} />}
          message="Pronto para funcionar offline"
          onClose={() => setOfflineReady(false)}
        />
      )}
      {needRefresh && (
        <Toast
          icon={<RefreshCw size={14} />}
          message="Nova versão disponível"
          action={{ label: 'Atualizar', onClick: () => updateServiceWorker(true) }}
          onClose={() => setNeedRefresh(false)}
        />
      )}
      {showInstall && (
        <Toast
          icon={<Download size={14} />}
          message="Instalar o Nexus"
          action={{ label: 'Instalar', onClick: handleInstall }}
          onClose={() => setShowInstall(false)}
        />
      )}
    </div>
  )
}

function Toast({
  icon,
  message,
  action,
  onClose,
}: {
  icon: React.ReactNode
  message: string
  action?: { label: string; onClick: () => void }
  onClose: () => void
}) {
  return (
    <div className="glass-panel flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-xs">
      <span className="text-accent">{icon}</span>
      <span className="flex-1 text-text">{message}</span>
      {action && (
        <button
          onClick={action.onClick}
          className="shrink-0 font-semibold uppercase tracking-wide text-accent hover:brightness-110"
        >
          {action.label}
        </button>
      )}
      <button onClick={onClose} className="shrink-0 text-faint hover:text-muted">
        <X size={12} />
      </button>
    </div>
  )
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
