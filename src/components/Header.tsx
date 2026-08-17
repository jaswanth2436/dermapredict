import React, { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Sparkles, Wifi, WifiOff, Bell, Search } from 'lucide-react'

export default function Header() {
  const { user } = useAuth()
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

  return (
    <header
      className="flex items-center justify-between gap-4 px-5 py-3.5 shrink-0"
      style={{
        background: 'rgba(6,12,26,0.75)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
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

      {/* Right: badges + avatar */}
      <div className="flex items-center gap-2">
        {/* AI Active */}
        <div
          className="hidden lg:flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold"
          style={{
            background: 'rgba(0,229,204,0.1)',
            border: '1px solid rgba(0,229,204,0.2)',
            color: '#00e5cc',
          }}
        >
          <Sparkles size={12} className="animate-pulse" />
          <span>AI v2.4 Active</span>
        </div>

        {/* Network Status */}
        <div
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-bold"
          style={online
            ? { background: 'rgba(0,232,125,0.1)', border: '1px solid rgba(0,232,125,0.2)', color: '#00e87d' }
            : { background: 'rgba(255,94,126,0.1)', border: '1px solid rgba(255,94,126,0.2)', color: '#ff5e7e' }
          }
        >
          {online ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span className="hidden sm:inline">{online ? 'Online' : 'Offline'}</span>
        </div>

        {/* User avatar */}
        <div
          className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold shrink-0"
          style={{
            background: 'linear-gradient(135deg, #00e5cc, #7c5cff)',
            color: '#fff',
            boxShadow: '0 0 16px rgba(0,229,204,0.25)',
          }}
        >
          {initials}
        </div>
      </div>
    </header>
  )
}
