import React, { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Sparkles, ShieldCheck, User as UserIcon } from 'lucide-react'

export default function Header() {
  const { user } = useAuth()
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  return (
    <header className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200/70 bg-white/70 backdrop-blur-md">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1db7b2] to-[#73c8ff] shadow-lg shadow-cyan-500/20">
          <img src="/assets/logo.svg" alt="DermaPredict" className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-extrabold tracking-[0.24em] text-teal-700 uppercase">Clinical AI Portal</div>
          <div className="text-lg font-black tracking-tight text-slate-900">DermaPredict AI</div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* AI Engine Active Badge */}
        <div className="hidden lg:flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/80 px-3.5 py-1.5 text-xs font-bold text-teal-800 shadow-sm">
          <Sparkles size={14} className="text-teal-600 animate-pulse" />
          <span>AI Model v2.4 Active</span>
        </div>

        {/* Network Status Badge */}
        <div className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${online ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
          <span className={`h-2 w-2 rounded-full ${online ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
          {online ? 'Online' : 'Offline'}
        </div>

        {/* User Pill */}
        <div className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/90 px-2.5 py-1.5 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 text-xs font-bold text-white shadow-sm">
            {user?.name?.charAt(0)?.toUpperCase() || <UserIcon size={14} />}
          </div>
          <div className="hidden sm:block text-xs font-bold text-slate-800 pr-1">{user?.name || 'Patient Profile'}</div>
        </div>
      </div>
    </header>
  )
}
