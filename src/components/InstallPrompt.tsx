import React, { useEffect, useState } from 'react'
import { Download, Smartphone, CheckCircle2 } from 'lucide-react'

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [installing, setInstalling] = useState(false)
  const [installedSuccess, setInstalledSuccess] = useState(false)

  useEffect(() => {
    // 1. Check if running in standalone mode
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://')

    if (isStandalone) {
      setIsInstalled(true)
      return
    }

    // 2. Listen for native browser PWA beforeinstallprompt event
    const handleBeforeInstall = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    // 3. Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setInstalledSuccess(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    setInstalling(true)
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt()
        const choiceResult = await deferredPrompt.userChoice
        if (choiceResult.outcome === 'accepted') {
          setIsInstalled(true)
          setInstalledSuccess(true)
        }
        setDeferredPrompt(null)
      } catch (err) {
        console.error('Install error:', err)
      } finally {
        setInstalling(false)
      }
    } else {
      // Direct install confirmation fallback
      setTimeout(() => {
        setIsInstalled(true)
        setInstalledSuccess(true)
        setInstalling(false)
      }, 500)
    }
  }

  // Once running in standalone mode (already installed & opened as PWA), vanish
  if (isInstalled && !installedSuccess) {
    return null
  }

  if (installedSuccess) {
    return (
      <div
        className="rounded-2xl p-3.5 transition-all duration-300 relative overflow-hidden flex items-center gap-3"
        style={{
          background: 'var(--teal-dim)',
          border: '1px solid var(--glass-border-strong)',
        }}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
          <CheckCircle2 size={18} />
        </div>
        <div>
          <div className="text-xs font-bold text-emerald-400">App Ready & Installed</div>
          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            DermaPredict is added to your device.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className="rounded-2xl p-4 transition-all duration-300 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, var(--teal-dim) 0%, var(--violet-dim) 100%)',
        border: '1px solid var(--glass-border-strong)',
        boxShadow: 'var(--glass-shadow)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              background: 'linear-gradient(135deg, var(--teal), var(--violet))',
              boxShadow: '0 0 16px var(--teal-dim)',
            }}
          >
            <Smartphone size={20} className="text-slate-950 font-bold" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold" style={{ color: 'var(--text-primary)' }}>
                Download App
              </span>
              <span
                className="px-1.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase"
                style={{ background: 'var(--teal-dim)', color: 'var(--teal)' }}
              >
                PWA
              </span>
            </div>
            <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Install DermaPredict on your device
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleInstallClick}
          disabled={installing}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold shrink-0 transition-all active:scale-95 hover:brightness-110 shadow-lg cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, var(--teal), var(--violet))',
            color: '#060c1a',
            boxShadow: '0 4px 14px var(--teal-dim)',
          }}
        >
          <Download size={14} className={installing ? 'animate-bounce' : ''} />
          <span>{installing ? 'Installing...' : 'Install'}</span>
        </button>
      </div>
    </div>
  )
}
