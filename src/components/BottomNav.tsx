import React from 'react'
import { NavLink } from 'react-router-dom'
import { Home, Camera, Clock, MessageSquare, User } from 'lucide-react'

const items = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/new-scan', label: 'Scan', icon: Camera },
  { to: '/app/history', label: 'History', icon: Clock },
  { to: '/app/ai-chat', label: 'AI Chat', icon: MessageSquare },
  { to: '/app/profile', label: 'Profile', icon: User },
]

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-3 left-3 right-3 z-20 md:hidden rounded-[22px] p-1.5"
      style={{
        background: 'rgba(6,12,26,0.92)',
        border: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,229,204,0.06)',
      }}
    >
      <div className="grid grid-cols-5 gap-0.5">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition-all ${
                isActive
                  ? 'text-[#00e5cc]'
                  : 'text-[#5a6b88] hover:text-[#9aaac8]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-xl transition-all"
                  style={isActive ? {
                    background: 'rgba(0,229,204,0.15)',
                    boxShadow: '0 0 12px rgba(0,229,204,0.2)',
                  } : {}}
                >
                  <it.icon size={17} />
                </div>
                <span>{it.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
