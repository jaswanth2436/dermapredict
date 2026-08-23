import React, { useEffect, useState } from 'react'
import { Download, Smartphone, CheckCircle2, X, Share2, MoreVertical, PlusSquare, ExternalLink, Copy, Check, Laptop } from 'lucide-react'

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [installing, setInstalling] = useState(false)
  const [installedSuccess, setInstalledSuccess] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'android' | 'ios' | 'desktop'>('android')

  const liveAppUrl = 'https://jaswanth2436.github.io/dermapredict/'

  useEffect(() => {
    // 1. Detect platform for default tab
    const ua = navigator.userAgent || ''
    if (/iPhone|iPad|iPod/i.test(ua)) {
      setActiveTab('ios')
    } else if (/Android/i.test(ua)) {
      setActiveTab('android')
    } else {
      setActiveTab('desktop')
    }

    // 2. Check if running in standalone mode
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://')

    if (isStandalone) {
      setIsInstalled(true)
      return
    }

    // 3. Listen for native browser PWA beforeinstallprompt event
    const handleBeforeInstall = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    // 4. Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setInstalledSuccess(true)
      setDeferredPrompt(null)
      setShowModal(false)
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
        console.error('Install error:', err)
        setShowModal(true)
      } finally {
        setInstalling(false)
      }
    } else {
      // If native prompt is not available, show helpful interactive modal
      setShowModal(true)
    }
  }

  const copyLiveLink = () => {
    navigator.clipboard.writeText(liveAppUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  // Once running in standalone mode (already installed & opened as PWA), hide banner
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
            DermaPredict is added to your device home screen.
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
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
                  Install App
                </span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase"
                  style={{ background: 'var(--teal-dim)', color: 'var(--teal)' }}
                >
                  PWA
                </span>
              </div>
              <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Add DermaPredict to your Home Screen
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
            <span>{deferredPrompt ? (installing ? 'Installing...' : 'Install Now') : 'Install Guide'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Installation Guide Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div
            className="w-full max-w-md rounded-2xl p-6 relative overflow-hidden flex flex-col gap-4 shadow-2xl"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--glass-border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ background: 'var(--teal-dim)', color: 'var(--teal)' }}
                >
                  <Smartphone size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Install DermaPredict App</h3>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Progressive Web App (Works offline, 0 MB download)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg hover:bg-slate-500/20 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Direct Trigger If Ready */}
            {deferredPrompt && (
              <div
                className="p-3.5 rounded-xl flex items-center justify-between gap-3"
                style={{ background: 'var(--teal-dim)', border: '1px solid var(--teal)' }}
              >
                <div className="text-xs">
                  <div className="font-bold text-teal-400">1-Click Install Available</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Your browser is ready to install directly.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-teal-400 text-slate-950 hover:brightness-110 shadow"
                >
                  Install Now
                </button>
              </div>
            )}

            {/* Platform Selector Tabs */}
            <div className="flex p-1 rounded-xl bg-slate-800/40 border border-slate-700/50">
              <button
                type="button"
                onClick={() => setActiveTab('android')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'android'
                    ? 'bg-teal-500 text-slate-950 shadow font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Smartphone size={13} />
                <span>Android / Chrome</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ios')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'ios'
                    ? 'bg-teal-500 text-slate-950 shadow font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Share2 size={13} />
                <span>iPhone / Safari</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('desktop')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'desktop'
                    ? 'bg-teal-500 text-slate-950 shadow font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Laptop size={13} />
                <span>PC / Mac</span>
              </button>
            </div>

            {/* Tab Instructions */}
            <div className="space-y-2.5 text-xs">
              {activeTab === 'android' && (
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-bold text-[10px]">
                      1
                    </span>
                    <div>
                      <p className="font-semibold">Open in Chrome or Edge</p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Ensure you are using Google Chrome or Samsung Internet.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-bold text-[10px]">
                      2
                    </span>
                    <div>
                      <p className="font-semibold flex items-center gap-1">
                        Tap Menu <MoreVertical size={13} className="text-teal-400" />
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Tap the 3 dots in the top right corner of your browser.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-bold text-[10px]">
                      3
                    </span>
                    <div>
                      <p className="font-semibold">Tap &quot;Install App&quot; or &quot;Add to Home screen&quot;</p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Confirm by tapping &quot;Install&quot;. The app will install instantly on your phone.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'ios' && (
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-bold text-[10px]">
                      1
                    </span>
                    <div>
                      <p className="font-semibold">Open in Apple Safari</p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        iOS only supports web app installation through Safari.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-bold text-[10px]">
                      2
                    </span>
                    <div>
                      <p className="font-semibold flex items-center gap-1">
                        Tap Share Button <Share2 size={13} className="text-teal-400" />
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Tap the square share icon at the bottom of the screen.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-bold text-[10px]">
                      3
                    </span>
                    <div>
                      <p className="font-semibold flex items-center gap-1">
                        Tap &quot;Add to Home Screen&quot; <PlusSquare size={13} className="text-teal-400" />
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Scroll down and tap &quot;Add to Home Screen&quot;, then tap &quot;Add&quot; in the top-right.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'desktop' && (
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-bold text-[10px]">
                      1
                    </span>
                    <div>
                      <p className="font-semibold">Check the Address Bar</p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        In Chrome or Edge, look at the right end of the URL address bar.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-bold text-[10px]">
                      2
                    </span>
                    <div>
                      <p className="font-semibold flex items-center gap-1">
                        Click the Install Icon <Download size={13} className="text-teal-400" />
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Click &quot;Install DermaPredict&quot; or the monitor/download icon.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Live Web App HTTPS URL Box */}
            <div
              className="p-3 rounded-xl space-y-1.5"
              style={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)' }}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span style={{ color: 'var(--text-muted)' }}>Live HTTPS Web App Link:</span>
                <a
                  href={liveAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-teal-400 hover:underline"
                >
                  <span>Open</span>
                  <ExternalLink size={10} />
                </a>
              </div>
              <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <code className="text-[11px] text-slate-300 truncate flex-1 font-mono">{liveAppUrl}</code>
                <button
                  type="button"
                  onClick={copyLiveLink}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-teal-400 text-[10px] font-bold flex items-center gap-1 shrink-0 transition-colors"
                >
                  {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-[10px] text-slate-400">
                Tip: Opening the secure HTTPS link on your phone enables the 1-tap install feature immediately!
              </p>
            </div>

            {/* Close */}
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="w-full py-2.5 rounded-xl text-xs font-bold transition-all bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}

