import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, AlertTriangle, CheckCircle2, Info, Clock, X, TrendingUp, Calendar } from 'lucide-react'

type Notif = {
  id: number
  title: string
  detail: string
  level: 'info' | 'warning' | 'success' | 'urgent'
  time: string
  read: boolean
}

const INITIAL_NOTIFICATIONS: Notif[] = [
  {
    id: 1,
    title: '🔴 Urgent: Lesion Growth Detected',
    detail: 'Your latest scan shows a 2.1% increase in affected area compared to baseline. Dermatologist consultation recommended.',
    level: 'urgent',
    time: 'Just now',
    read: false,
  },
  {
    id: 2,
    title: 'Follow-Up Scan Due',
    detail: 'It has been 28 days since your last scan. For accurate progression tracking, complete a new scan in the next 2 days.',
    level: 'warning',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 3,
    title: 'Monitoring Stable — No Change',
    detail: 'No significant change was detected in the current 14-day review window. Keep up your care routine!',
    level: 'success',
    time: '3 days ago',
    read: false,
  },
  {
    id: 4,
    title: 'AI Model Updated to v2.4',
    detail: 'Our classification model has been updated with improved accuracy for Vitiligo and Psoriasis detection.',
    level: 'info',
    time: '5 days ago',
    read: true,
  },
  {
    id: 5,
    title: 'Weekly Report Ready',
    detail: 'Your 7-day progress summary is now available in the Reports section.',
    level: 'info',
    time: '1 week ago',
    read: true,
  },
]

const LEVEL_CONFIG = {
  urgent: { icon: AlertTriangle, color: 'var(--rose)', bg: 'rgba(255,94,126,0.1)', border: 'rgba(255,94,126,0.25)' },
  warning: { icon: TrendingUp, color: 'var(--amber)', bg: 'rgba(255,181,71,0.1)', border: 'rgba(255,181,71,0.25)' },
  success: { icon: CheckCircle2, color: 'var(--emerald)', bg: 'rgba(0,232,125,0.1)', border: 'rgba(0,232,125,0.25)' },
  info: { icon: Info, color: 'var(--sky)', bg: 'rgba(56,178,248,0.1)', border: 'rgba(56,178,248,0.25)' },
}

export default function Notifications() {
  const [notifs, setNotifs] = useState<Notif[]>(INITIAL_NOTIFICATIONS)
  const [streak] = useState(7)

  const dismiss = (id: number) => setNotifs((n) => n.filter((x) => x.id !== id))
  const markRead = (id: number) => setNotifs((n) => n.map((x) => x.id === id ? { ...x, read: true } : x))

  const unread = notifs.filter((n) => !n.read).length

  return (
    <div className="max-w-2xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
            Smart Alerts
          </div>
          <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
            Notifications
          </h2>
        </div>
        {unread > 0 && (
          <span
            className="rounded-full px-3 py-1 text-xs font-extrabold"
            style={{ background: 'rgba(255,94,126,0.12)', border: '1px solid rgba(255,94,126,0.3)', color: 'var(--rose)' }}
          >
            {unread} unread
          </span>
        )}
      </div>

      {/* Streak Banner */}
      <div
        className="rounded-2xl p-4 flex items-center gap-4 shadow-sm"
        style={{
          background: 'linear-gradient(135deg, rgba(255,181,71,0.14), rgba(255,94,126,0.08))',
          border: '1px solid rgba(255,181,71,0.3)',
        }}
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-sm"
          style={{ background: 'rgba(255,181,71,0.2)', border: '1px solid rgba(255,181,71,0.3)' }}
        >
          🔥
        </div>
        <div className="flex-1">
          <div className="text-sm font-bold" style={{ color: 'var(--amber)' }}>
            {streak}-Day Monitoring Streak!
          </div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            You've been actively tracking your skin health. Keep going!
          </div>
        </div>
        <div className="text-3xl font-black" style={{ color: 'var(--amber)' }}>
          {streak}
        </div>
      </div>

      {/* Next Scan Reminder */}
      <div
        className="rounded-2xl p-4 flex items-center gap-4 shadow-sm"
        style={{ background: 'var(--teal-dim)', border: '1px solid var(--glass-border-strong)' }}
      >
        <Calendar size={22} style={{ color: 'var(--teal)', flexShrink: 0 }} />
        <div className="flex-1">
          <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Next Recommended Scan</div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            In 2 days — optimal 30-day monitoring cycle
          </div>
        </div>
        <Link
          to="/app/new-scan"
          className="rounded-xl px-3.5 py-1.5 text-xs font-bold shrink-0 premium-button shadow-sm inline-block"
        >
          Scan Now
        </Link>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifs.length === 0 && (
          <div className="premium-card rounded-2xl p-8 text-center">
            <Bell size={28} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>All caught up! No new notifications.</div>
          </div>
        )}
        {notifs.map((notif) => {
          const cfg = LEVEL_CONFIG[notif.level]
          return (
            <div
              key={notif.id}
              className="rounded-2xl p-4 transition-all shadow-sm cursor-pointer"
              style={{
                background: notif.read ? 'var(--bg-subtle)' : cfg.bg,
                border: `1px solid ${notif.read ? 'var(--glass-border)' : cfg.border}`,
                opacity: notif.read ? 0.75 : 1,
              }}
              onClick={() => markRead(notif.id)}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl mt-0.5"
                  style={{ background: 'var(--bg-card)', color: cfg.color, border: `1px solid ${cfg.border}` }}
                >
                  <cfg.icon size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
                      {notif.title}
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); dismiss(notif.id) }}
                      className="shrink-0 p-1 rounded-lg transition-all"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {notif.detail}
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Clock size={11} style={{ color: 'var(--text-muted)' }} />
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{notif.time}</span>
                    {!notif.read && (
                      <span
                        className="ml-2 h-2 w-2 rounded-full"
                        style={{ background: cfg.color }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {notifs.length > 0 && (
        <button
          onClick={() => setNotifs([])}
          className="w-full text-center text-xs font-semibold py-2 transition-all"
          style={{ color: 'var(--text-muted)' }}
        >
          Clear all notifications
        </button>
      )}
    </div>
  )
}
