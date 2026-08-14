import React from 'react'
import { NavLink } from 'react-router-dom'
import { Home, Camera, Clock, FileText, BarChart3, Bell, User } from 'lucide-react'

const items = [
  { to: '/app', label: 'Home', icon: Home },
  { to: '/app/new-scan', label: 'Scan', icon: Camera },
  { to: '/app/history', label: 'History', icon: Clock },
  { to: '/app/compare', label: 'Compare', icon: BarChart3 },
  { to: '/app/profile', label: 'Profile', icon: User }
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-3 left-3 right-3 z-20 md:hidden rounded-[22px] border border-slate-200/80 bg-white/90 p-1.5 shadow-[0_20px_50px_rgba(15,32,46,0.12)] backdrop-blur-xl">
      <div className="grid grid-cols-5 gap-1">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition-colors ${isActive ? 'bg-teal-50 text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-800'}`
            }
          >
            <it.icon size={18} />
            <span>{it.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
