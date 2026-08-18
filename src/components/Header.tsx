import React, { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { Sparkles, Wifi, WifiOff, Sun, Moon } from 'lucide-react'

export default function Header() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [online, setOnline] = useState(navigator.onLine)
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    const tick = setInterval(() => setTime(new Date()), 60000)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
      clearInterval(tick)
    }
  }, [])

  const greeting = () => {
    const h = time.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  const isDark = theme === 'dark'

  return (
    <header
      className="flex items-center justify-between gap-4 px-5 py-3.5 shrink-0"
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
          {user?.name || 'Welcome back'}
        </div>
      </div>

      {/* Right: badges + toggle + avatar */}
      <div className="flex items-center gap-2">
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
