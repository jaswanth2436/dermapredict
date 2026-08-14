import React from 'react'
import { NavLink } from 'react-router-dom'
import { Home, Camera, Clock, FileText, BarChart3, Bell, User } from 'lucide-react'

const items = [
  { to: '/app', label: 'Dashboard', icon: Home },
  { to: '/app/new-scan', label: 'New Scan', icon: Camera },
  { to: '/app/history', label: 'History', icon: Clock },
  { to: '/app/compare', label: 'Compare', icon: BarChart3 },
  { to: '/app/notifications', label: 'Alerts', icon: Bell },
  { to: '/app/report/latest', label: 'Reports', icon: FileText },
  { to: '/app/profile', label: 'Profile', icon: User }
]

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col w-72 border-r border-slate-200/80 bg-[linear-gradient(180deg,_rgba(255,255,255,0.82),_rgba(245,250,252,0.9))] p-5">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1db7b2] to-[#73c8ff] shadow-lg shadow-cyan-500/20">
          <img src="/assets/logo.svg" alt="logo" className="h-7 w-7" />
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-400">Care AI</div>
          <div className="text-xl font-bold text-slate-800">DermaPredict</div>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              `nav-pill flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium ${isActive ? 'active' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-800'}`
            }
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 shadow-sm">
              <it.icon size={17} />
            </div>
            <span>{it.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 rounded-2xl bg-gradient-to-r from-[#ebfbfa] to-[#edf7ff] p-3 border border-teal-100">
        <div className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Prototype</div>
        <div className="mt-2 text-sm text-slate-600">Research prototype — not a medical device</div>
      </div>
    </aside>
  )
}
