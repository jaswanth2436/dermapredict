import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  Home, Camera, Clock, BarChart3, Bell, User,
  MessageSquare, BookOpen, FileText, Zap
} from 'lucide-react'

const items = [
  { to: '/app', label: 'Dashboard', icon: Home, end: true },
  { to: '/app/new-scan', label: 'New Scan', icon: Camera },
  { to: '/app/history', label: 'History', icon: Clock },
  { to: '/app/compare', label: 'Compare', icon: BarChart3 },
  { to: '/app/ai-chat', label: 'AI Chat', icon: MessageSquare, badge: 'AI' },
  { to: '/app/learn', label: 'Learn', icon: BookOpen },
  { to: '/app/notifications', label: 'Alerts', icon: Bell, badge: '3' },
  { to: '/app/report/latest', label: 'Reports', icon: FileText },
  { to: '/app/profile', label: 'Profile', icon: User },
]

export default function Sidebar() {
  return (
    <aside
      className="hidden md:flex md:flex-col w-64 shrink-0"
      style={{
        background: 'rgba(6,12,26,0.85)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 flex items-center gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl shrink-0 animate-pulse-ring"
          style={{
            background: 'linear-gradient(135deg, #00e5cc 0%, #7c5cff 100%)',
            boxShadow: '0 0 20px rgba(0,229,204,0.3)',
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
        <div className="h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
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
              style={{ background: 'rgba(255,255,255,0.05)' }}
            >
              <it.icon size={16} />
            </div>
            <span className="flex-1">{it.label}</span>
            {it.badge && (
              <span
                className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                style={{
                  background: it.badge === 'AI'
                    ? 'linear-gradient(135deg, rgba(124,92,255,0.4), rgba(0,229,204,0.3))'
                    : 'rgba(255,94,126,0.25)',
                  border: it.badge === 'AI'
                    ? '1px solid rgba(124,92,255,0.4)'
                    : '1px solid rgba(255,94,126,0.35)',
                  color: it.badge === 'AI' ? '#a78bff' : '#ff8fa8',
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
            background: 'rgba(0,229,204,0.05)',
            border: '1px solid rgba(0,229,204,0.12)',
          }}
        >
          <div className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>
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
