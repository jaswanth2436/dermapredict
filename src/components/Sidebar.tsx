import React, { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { readNotifications } from '../utils/appStorage'
import {
  Home, Camera, Clock, BarChart3, Bell, User,
  MessageSquare, BookOpen, FileText, Zap
} from 'lucide-react'

export default function Sidebar() {
  const location = useLocation()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const list = readNotifications()
    const count = list.filter((n) => !n.read).length
    setUnreadCount(count)
  }, [location.pathname])

  const items = [
    { to: '/app', label: 'Dashboard', icon: Home, end: true },
    { to: '/app/new-scan', label: 'New Scan', icon: Camera },
    { to: '/app/history', label: 'History', icon: Clock },
    { to: '/app/compare', label: 'Compare', icon: BarChart3 },
    { to: '/app/ai-chat', label: 'AI Chat', icon: MessageSquare, badge: 'AI' },
    { to: '/app/learn', label: 'Learn', icon: BookOpen },
    { to: '/app/notifications', label: 'Alerts', icon: Bell, badge: unreadCount > 0 ? String(unreadCount) : undefined },
    { to: '/app/report/latest', label: 'Reports', icon: FileText },
    { to: '/app/profile', label: 'Profile', icon: User },
  ]
  return (
    <aside
      className="hidden md:flex md:flex-col w-64 shrink-0 transition-colors duration-200"
      style={{
        background: 'var(--glass-bg)',
        borderRight: '1px solid var(--glass-border)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 flex items-center gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl shrink-0"
          style={{
            background: 'linear-gradient(135deg, var(--teal) 0%, var(--violet) 100%)',
            boxShadow: '0 0 20px var(--teal-dim)',
          }}
        >
          <Zap size={20} className="text-white" fill="white" />
        </div>
        <div>
          <div className="text-[9px] font-bold uppercase tracking-[0.28em]" style={{ color: 'var(--text-muted)' }}>
            Clinical AI
          </div>
          <div className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
            DermaPredict
          </div>
        </div>
      </div>

      <div className="px-3 mb-2">
        <div className="h-px" style={{ background: 'var(--glass-border)' }} />
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `nav-pill flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all relative ${
                isActive ? 'active' : ''
              }`
            }
          >
            <div
              className="nav-icon-wrap flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-all"
              style={{ background: 'var(--bg-subtle)' }}
            >
              <it.icon size={16} />
            </div>
            <span className="flex-1 truncate">{it.label}</span>
            {it.badge && (
              <span
                className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                style={{
                  background: it.badge === 'AI'
                    ? 'var(--violet-dim)'
                    : 'rgba(255,94,126,0.18)',
                  border: it.badge === 'AI'
                    ? '1px solid var(--violet-dim)'
                    : '1px solid rgba(255,94,126,0.3)',
                  color: it.badge === 'AI' ? 'var(--violet)' : 'var(--rose)',
                }}
              >
                {it.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom disclaimer */}
      <div className="px-4 py-4">
        <div
          className="rounded-xl p-3 text-center"
          style={{
            background: 'var(--teal-dim)',
            border: '1px solid var(--glass-border-strong)',
          }}
        >
          <div className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--teal)' }}>
            Research Prototype
          </div>
          <div className="text-[11px] leading-tight" style={{ color: 'var(--text-muted)' }}>
            Not a certified medical device
          </div>
        </div>
      </div>
    </aside>
  )
}
