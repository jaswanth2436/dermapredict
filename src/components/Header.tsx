import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { useAgeMode, AGE_CONFIGS, AgeMode } from '../hooks/useAgeMode'
import { Sparkles, Wifi, WifiOff, Sun, Moon, ChevronDown, Check } from 'lucide-react'

export default function Header() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { ageMode, setAgeMode, config: ageConfig } = useAgeMode()
  const [online, setOnline] = useState(navigator.onLine)
  const [time, setTime] = useState(new Date())
  const [ageMenuOpen, setAgeMenuOpen] = useState(false)
  const ageMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    const tick = setInterval(() => setTime(new Date()), 60000)

    function handleClickOutside(e: MouseEvent) {
      if (ageMenuRef.current && !ageMenuRef.current.contains(e.target as Node)) {
        setAgeMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
      clearInterval(tick)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const greeting = () => {
    const h = time.getHours()
    const timeGreeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
    if (ageMode === 'kids') return '🌟 ' + ageConfig.greetingPrefix
    return timeGreeting
  }

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  const isDark = theme === 'dark'

  return (
    <header
      className="flex items-center justify-between gap-4 px-5 py-3.5 shrink-0 relative z-30"
      style={{
        background: isDark ? 'rgba(6,12,26,0.75)' : 'rgba(255,255,255,0.88)',
        borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'}`,
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* Left: greeting */}
      <div className="flex flex-col min-w-0">
        <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
          {greeting()},
        </div>
        <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
          {user?.name || (ageMode === 'kids' ? 'Skin Hero' : 'Welcome back')}
        </div>
      </div>

      {/* Right: age selector + badges + toggle + avatar */}
      <div className="flex items-center gap-2">
        {/* Age Mode Switcher Pill */}
        <div className="relative" ref={ageMenuRef}>
          <button
            type="button"
            onClick={() => setAgeMenuOpen(!ageMenuOpen)}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all"
            style={{
              background: ageConfig.badgeBg,
              border: `1px solid ${ageConfig.accentColor}50`,
              color: ageConfig.accentColor,
            }}
            title="Switch Age-Adaptive Interface Mode"
          >
            <span>{ageConfig.icon}</span>
            <span className="hidden sm:inline">{ageConfig.label}</span>
            <ChevronDown size={13} className={`transition-transform duration-200 ${ageMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown Menu */}
          {ageMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-64 rounded-2xl p-2 shadow-2xl animate-fade-in-up"
              style={{
                background: isDark ? '#0b1528' : '#ffffff',
                border: '1px solid var(--glass-border-strong)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              }}
            >
              <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-white/5 mb-1">
                Age Interface Mode
              </div>
              {(Object.keys(AGE_CONFIGS) as AgeMode[]).map((modeKey) => {
                const conf = AGE_CONFIGS[modeKey]
                const isSelected = ageMode === modeKey
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => {
                      setAgeMode(modeKey)
                      setAgeMenuOpen(false)
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-all"
                    style={{
                      background: isSelected ? conf.badgeBg : 'transparent',
                      color: isSelected ? conf.accentColor : 'var(--text-primary)',
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base">{conf.icon}</span>
                      <div>
                        <div className="text-xs font-bold leading-tight">{conf.label}</div>
                        <div className="text-[10px] text-slate-400 leading-tight">{conf.ageRange}</div>
                      </div>
                    </div>
                    {isSelected && <Check size={14} style={{ color: conf.accentColor }} />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* AI Active */}
        <div
          className="hidden lg:flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold"
          style={{
            background: 'var(--teal-dim)',
            border: '1px solid rgba(0,229,204,0.2)',
            color: 'var(--teal)',
          }}
        >
          <Sparkles size={12} className="animate-pulse" />
          <span>AI v2.4</span>
        </div>

        {/* Network Status */}
        <div
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-bold"
          style={online
            ? { background: 'rgba(0,232,125,0.1)', border: '1px solid rgba(0,232,125,0.25)', color: 'var(--emerald)' }
            : { background: 'rgba(255,94,126,0.1)', border: '1px solid rgba(255,94,126,0.25)', color: 'var(--rose)' }
          }
        >
          {online ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span className="hidden sm:inline">{online ? 'Online' : 'Offline'}</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          id="theme-toggle-btn"
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-all"
          style={{
            background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
            color: 'var(--text-muted)',
          }}
        >
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* User avatar */}
        <div
          className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold shrink-0"
          style={{
            background: 'linear-gradient(135deg, var(--teal), var(--violet))',
            color: '#fff',
            boxShadow: '0 0 12px rgba(0,229,204,0.2)',
          }}
        >
          {initials}
        </div>
      </div>
    </header>
  )
}
