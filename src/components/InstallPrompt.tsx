import React, { useEffect, useState } from 'react'
import { Download, Smartphone, Share, Plus, X, Sparkles, Check } from 'lucide-react'

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [showGuideModal, setShowGuideModal] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [installing, setInstalling] = useState(false)
  const [installedSuccess, setInstalledSuccess] = useState(false)

  useEffect(() => {
    // 1. Check if already running in standalone/PWA mode
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://')

    if (isStandalone) {
      setIsInstalled(true)
      return
    }

    // 2. Detect iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase()
    const ios = /iphone|ipad|ipod/.test(userAgent) && !(window as any).MSStream
    setIsIOS(ios)

    // 3. Listen for browser PWA install prompt event
    const handleBeforeInstall = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    // 4. Listen for app installed event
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
    if (deferredPrompt) {
      setInstalling(true)
      try {
        await deferredPrompt.prompt()
        const choiceResult = await deferredPrompt.userChoice
        if (choiceResult.outcome === 'accepted') {
          setIsInstalled(true)
          setInstalledSuccess(true)
        }
        setDeferredPrompt(null)
      } catch (err) {
        console.error('Install prompt error:', err)
      } finally {
        setInstalling(false)
      }
    } else {
      // If native deferred prompt isn't directly available (iOS or desktop browser manual install)
      setShowGuideModal(true)
    }
  }

  // Once installed, vanish completely
  if (isInstalled && !installedSuccess) {
    return null
  }

  return (
    <>
      {/* Install Card in Login */}
      <div
        className="rounded-2xl p-4 transition-all duration-300 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(0, 229, 204, 0.08) 0%, rgba(124, 92, 255, 0.08) 100%)',
          border: '1px solid rgba(0, 229, 204, 0.25)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                background: 'linear-gradient(135deg, #00e5cc, #7c5cff)',
                boxShadow: '0 0 16px rgba(0, 229, 204, 0.3)',
              }}
            >
              <Smartphone size={20} className="text-slate-950 font-bold" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold text-white">Download App</span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase"
                  style={{ background: 'rgba(0, 229, 204, 0.15)', color: '#00e5cc' }}
                >
                  PWA
                </span>
              </div>
              <p className="text-[11px] truncate text-slate-400 mt-0.5">
                Install DermaPredict on your home screen
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstallClick}
            disabled={installing}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-slate-950 shrink-0 transition-all active:scale-95 hover:brightness-110 shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #00e5cc, #7c5cff)',
              boxShadow: '0 4px 14px rgba(0, 229, 204, 0.25)',
            }}
          >
            <Download size={14} className={installing ? 'animate-bounce' : ''} />
            <span>{installing ? 'Installing...' : 'Install'}</span>
          </button>
        </div>
      </div>

      {/* Manual Installation Guide Modal (for iOS or browsers when beforeinstallprompt is not triggered) */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in-up">
          <div
            className="w-full max-w-sm rounded-3xl p-6 relative shadow-2xl overflow-hidden"
            style={{
              background: '#0b1528',
              border: '1px solid rgba(0, 229, 204, 0.3)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 30px rgba(0, 229, 204, 0.15)',
            }}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/5 text-slate-400 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{ background: 'linear-gradient(135deg, #00e5cc, #7c5cff)' }}
              >
                <Smartphone size={20} className="text-slate-950 font-bold" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Install DermaPredict</h3>
                <p className="text-xs text-slate-400">Quick standalone setup</p>
              </div>
            </div>

            {isIOS ? (
              /* iOS Safari Guide */
              <div className="space-y-3.5 my-4">
                <div
                  className="rounded-2xl p-3.5 text-xs text-slate-300 space-y-2.5"
                  style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
                >
                  <div className="flex items-center gap-2.5 text-white font-bold">
                    <span className="flex h-5 w-5 rounded-full bg-teal-400/20 text-teal-300 items-center justify-center text-[10px]">1</span>
                    <span>Tap the Safari Share button</span>
                    <Share size={15} className="text-teal-400 ml-auto" />
                  </div>
                  <p className="text-[11px] text-slate-400 pl-7">
                    Located at the bottom of your screen in Safari.
                  </p>
                </div>

                <div
                  className="rounded-2xl p-3.5 text-xs text-slate-300 space-y-2.5"
                  style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
                >
                  <div className="flex items-center gap-2.5 text-white font-bold">
                    <span className="flex h-5 w-5 rounded-full bg-teal-400/20 text-teal-300 items-center justify-center text-[10px]">2</span>
                    <span>Select "Add to Home Screen"</span>
                    <Plus size={15} className="text-teal-400 ml-auto" />
                  </div>
                  <p className="text-[11px] text-slate-400 pl-7">
                    Scroll down in the share menu and tap "Add to Home Screen".
                  </p>
                </div>
              </div>
            ) : (
              /* Android / Desktop Chrome / Edge Guide */
              <div className="space-y-3 my-4">
                <div
                  className="rounded-2xl p-3.5 text-xs text-slate-300 space-y-1.5"
                  style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
                >
                  <div className="font-bold text-white flex items-center gap-2">
                    <Sparkles size={14} className="text-teal-400" />
                    <span>In Chrome / Edge address bar</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Click the <strong>Install</strong> icon (➕ / 📥) at the right end of the address bar.
                  </p>
                </div>

                <div
                  className="rounded-2xl p-3.5 text-xs text-slate-300 space-y-1.5"
                  style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
                >
                  <div className="font-bold text-white flex items-center gap-2">
                    <Download size={14} className="text-teal-400" />
                    <span>Or from the browser menu</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Open browser menu (⋮) and click <strong>"Install DermaPredict"</strong> or <strong>"Add to phone"</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full mt-2 py-3 rounded-xl text-xs font-bold text-slate-950 transition-all hover:brightness-110"
              style={{ background: 'linear-gradient(135deg, #00e5cc, #7c5cff)' }}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}
