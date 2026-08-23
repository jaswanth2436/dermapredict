import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bell, AlertTriangle, CheckCircle2, Info, Clock, X, TrendingUp, Calendar, Camera } from 'lucide-react'
import { readNotifications, writeNotifications, AppNotification, readScanHistory } from '../utils/appStorage'

const LEVEL_CONFIG = {
  urgent: { icon: AlertTriangle, color: 'var(--rose)', bg: 'rgba(255,94,126,0.1)', border: 'rgba(255,94,126,0.25)' },
  warning: { icon: TrendingUp, color: 'var(--amber)', bg: 'rgba(255,181,71,0.1)', border: 'rgba(255,181,71,0.25)' },
  success: { icon: CheckCircle2, color: 'var(--emerald)', bg: 'rgba(0,232,125,0.1)', border: 'rgba(0,232,125,0.25)' },
  info: { icon: Info, color: 'var(--sky)', bg: 'rgba(56,178,248,0.1)', border: 'rgba(56,178,248,0.25)' },
}

export default function Notifications() {
  const [notifs, setNotifs] = useState<AppNotification[]>([])
  const [scansCount, setScansCount] = useState(0)

  useEffect(() => {
    const list = readNotifications()
    setNotifs(list)
    const history = readScanHistory()
    setScansCount(history.length)
  }, [])

  const dismiss = (id: number) => {
    const updated = notifs.filter((x) => x.id !== id)
    setNotifs(updated)
    writeNotifications(updated)
  }

  const markRead = (id: number) => {
    const updated = notifs.map((x) => x.id === id ? { ...x, read: true } : x)
    setNotifs(updated)
    writeNotifications(updated)
  }

  const markAllRead = () => {
    const updated = notifs.map((x) => ({ ...x, read: true }))
    setNotifs(updated)
    writeNotifications(updated)
  }

  const unread = notifs.filter((n) => !n.read).length
  const streak = scansCount > 0 ? Math.min(30, scansCount * 2 + 1) : 1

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
        <div className="flex items-center gap-3">
          {unread > 0 && (
            <button
              onClick={markAllRead}
              className="text-xs font-bold transition-all hover:underline"
              style={{ color: 'var(--teal)' }}
            >
              Mark all read
            </button>
          )}
          {unread > 0 && (
            <span
              className="rounded-full px-3 py-1 text-xs font-extrabold"
              style={{ background: 'rgba(255,94,126,0.12)', border: '1px solid rgba(255,94,126,0.3)', color: 'var(--rose)' }}
            >
              {unread} unread
            </span>
          )}
        </div>
      </div>

      {/* Streak / Welcome Banner */}
      <div
        className="rounded-2xl p-4 flex items-center gap-4 shadow-sm"
        style={{
          background: 'linear-gradient(135deg, rgba(255,181,71,0.14), rgba(255,94,126,0.08))',
          border: '1px solid rgba(255,181,71,0.3)',
        }}
      >
        <div className="text-3xl font-black shrink-0">
          {scansCount === 0 ? '🌱' : '🔥'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            {scansCount === 0 ? 'Day 1 of Skin Health Monitoring' : `${streak}-Day Monitoring Consistency`}
          </div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {scansCount === 0
              ? 'Complete your baseline scan to establish your lesion progression baseline.'
              : 'You are on track! Consistent photographic logs improve AI progression accuracy.'}
          </div>
        </div>
        {scansCount === 0 && (
          <Link
            to="/app/new-scan"
            className="shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold premium-button shadow-md"
          >
            Scan Now
          </Link>
        )}
      </div>

      {/* Notification items */}
      {notifs.length === 0 ? (
        <div className="premium-card rounded-2xl p-8 text-center">
          <Bell size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            All caught up!
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            No unread notifications or smart alerts at this time.
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {notifs.map((n) => {
            const cfg = LEVEL_CONFIG[n.level] || LEVEL_CONFIG.info
            const Icon = cfg.icon
            return (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className="premium-card rounded-2xl p-4 transition-all cursor-pointer relative flex gap-3.5 items-start"
                style={{
                  border: n.read ? '1px solid var(--glass-border)' : `1px solid ${cfg.border}`,
                  background: n.read ? 'var(--bg-card)' : 'var(--bg-subtle)',
                }}
              >
                {/* Level Icon */}
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base"
                  style={{ background: cfg.bg, color: cfg.color }}
                >
                  <Icon size={18} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pr-6">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {n.title}
                    </span>
                    {!n.read && (
                      <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: cfg.color }} />
                    )}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {n.detail}
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold mt-2" style={{ color: 'var(--text-muted)' }}>
                    <Clock size={11} /> {n.time}
                  </div>
                </div>

                {/* Dismiss button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    dismiss(n.id)
                  }}
                  className="absolute top-3.5 right-3.5 p-1 rounded-lg transition-all hover:opacity-100 opacity-40"
                  style={{ color: 'var(--text-muted)' }}
                  title="Dismiss notification"
                >
                  <X size={14} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
