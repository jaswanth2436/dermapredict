import React, { useState, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useAgeMode, AGE_CONFIGS, AgeMode } from '../hooks/useAgeMode'
import { readScanHistory } from '../utils/appStorage'
import { User, Mail, Calendar, Edit3, Save, X, LogOut, Shield, Camera, Flame, Activity, BarChart3, Sparkles } from 'lucide-react'

const FITZPATRICK_TYPES = [
  { id: 1, label: 'Type I', desc: 'Very fair, always burns', color: '#ffe4c4' },
  { id: 2, label: 'Type II', desc: 'Fair, usually burns', color: '#f5cba7' },
  { id: 3, label: 'Type III', desc: 'Medium, sometimes burns', color: '#d4a27f' },
  { id: 4, label: 'Type IV', desc: 'Olive, rarely burns', color: '#b07d55' },
  { id: 5, label: 'Type V', desc: 'Brown, very rarely burns', color: '#7d4f35' },
  { id: 6, label: 'Type VI', desc: 'Dark brown/black, never burns', color: '#4a2c1a' },
]

export default function Profile() {
  const { user, logout } = useAuth()
  const { ageMode, setAgeMode, config: activeAgeConfig } = useAgeMode()
  const nav = useNavigate()
  const [editing, setEditing] = useState(false)
  const [skinType, setSkinType] = useState(2)
  const [historyNotes, setHistoryNotes] = useState('')
  const [allergies, setAllergies] = useState('')

  const history = useMemo(() => readScanHistory(), [])

  const totalScans = history.length
  const conditionsCount = useMemo(() => {
    const unique = new Set(history.map((s) => s.disease).filter(Boolean))
    return unique.size
  }, [history])

  const avgRisk = useMemo(() => {
    if (!history.length) return '0.00'
    const sum = history.reduce((acc, s) => acc + (s.riskScore ?? 0.5), 0)
    return (sum / history.length).toFixed(2)
  }, [history])

  const dayStreak = totalScans > 0 ? Math.min(30, totalScans * 2 + 1) : 1

  function handleLogout() {
    logout()
    nav('/login')
  }

  const joinDate = (() => {
    const raw = user?.created_at || user?.createdAt
    if (!raw) return 'Recently joined'
    try { return new Date(raw).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) }
    catch { return 'Recently joined' }
  })()

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  const stats = [
    { label: 'Total Scans', value: String(totalScans), icon: Camera, color: 'var(--teal)' },
    { label: 'Day Streak', value: String(dayStreak), icon: Flame, color: 'var(--amber)' },
    { label: 'Conditions', value: String(conditionsCount), icon: Activity, color: 'var(--violet)' },
    { label: 'Risk Score Avg', value: avgRisk, icon: BarChart3, color: 'var(--rose)' },
  ]

  return (
    <div className="max-w-2xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header */}
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
          Account
        </div>
        <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
          My Profile
        </h2>
      </div>

      {/* Avatar + Identity Card */}
      <div
        className="relative rounded-3xl p-6 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--teal-dim), var(--violet-dim))',
          border: '1px solid var(--glass-border-strong)',
        }}
      >
        <div className="flex items-center gap-5 relative z-10">
          {/* Avatar */}
          <div className="relative">
            <div
              className="h-20 w-20 rounded-[24px] flex items-center justify-center text-2xl font-black shadow-lg"
              style={{
                background: 'linear-gradient(135deg, var(--teal), var(--violet))',
                color: '#fff',
              }}
            >
              {initials}
            </div>
          </div>

          {/* Name + Info */}
          <div className="flex-1 min-w-0">
            <div className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>
              {user?.name || 'Patient'}
            </div>
            <div className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {user?.email || 'Not provided'}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className="text-[11px] font-bold rounded-full px-2.5 py-1"
                style={{ background: 'var(--teal-dim)', border: '1px solid var(--glass-border-strong)', color: 'var(--teal)' }}
              >
                ✓ Verified Patient
              </span>
            </div>
          </div>

          <button
            onClick={() => setEditing(!editing)}
            className="p-2.5 rounded-xl transition-all shrink-0"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
          >
            {editing ? <X size={18} /> : <Edit3 size={18} />}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="premium-card rounded-2xl p-3 text-center"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl mx-auto mb-2"
              style={{ background: 'var(--bg-subtle-hover)', color: s.color }}>
              <s.icon size={15} />
            </div>
            <div className="text-lg font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[9px] font-bold uppercase tracking-wider mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Info Card */}
      <div className="premium-card rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Personal Information</h3>
        <div className="space-y-3">
          {[
            { icon: User, label: 'Full Name', value: user?.name || 'Not provided' },
            { icon: Mail, label: 'Email', value: user?.email || 'Not provided' },
            { icon: Calendar, label: 'Date of Birth', value: user?.dob || 'Not specified' },
            { icon: Shield, label: 'Account Created', value: joinDate },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 text-xs">
              <div className="flex items-center gap-2.5" style={{ color: 'var(--text-muted)' }}>
                <item.icon size={14} />
                <span>{item.label}</span>
              </div>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Age Mode Switcher */}
      <div className="premium-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Age-Adaptive Interface Mode</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Tailor AI explanations and terminology to your demographic.</p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full"
            style={{ background: activeAgeConfig.badgeBg, color: activeAgeConfig.accentColor, border: `1px solid ${activeAgeConfig.accentColor}40` }}>
            {activeAgeConfig.icon} {activeAgeConfig.label}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(Object.keys(AGE_CONFIGS) as AgeMode[]).map((mode) => {
            const cfg = AGE_CONFIGS[mode]
            const isSel = ageMode === mode
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setAgeMode(mode)}
                className="rounded-2xl p-3 text-left transition-all relative overflow-hidden"
                style={{
                  background: isSel ? cfg.badgeBg : 'var(--bg-subtle)',
                  border: isSel ? `1.5px solid ${cfg.accentColor}` : '1px solid var(--glass-border)',
                }}
              >
                <div className="text-xl mb-1.5">{cfg.icon}</div>
                <div className="text-xs font-bold" style={{ color: isSel ? cfg.accentColor : 'var(--text-primary)' }}>
                  {cfg.label}
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {mode === 'kids' && 'Ages 4–12'}
                  {mode === 'teens' && 'Ages 13–19'}
                  {mode === 'adults' && 'Ages 20–59'}
                  {mode === 'seniors' && 'Ages 60+'}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Fitzpatrick Skin Type */}
      <div className="premium-card rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Fitzpatrick Skin Phototype</h3>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Helps calibrate melanin absorption and UV sensitivity models.</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {FITZPATRICK_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setSkinType(t.id)}
              className="rounded-xl p-2.5 text-center transition-all"
              style={{
                background: skinType === t.id ? 'var(--teal-dim)' : 'var(--bg-subtle)',
                border: skinType === t.id ? '1.5px solid var(--teal)' : '1px solid var(--glass-border)',
              }}
            >
              <div
                className="h-5 w-5 rounded-full mx-auto mb-1.5 shadow-sm border border-black/20"
                style={{ background: t.color }}
              />
              <div className="text-[10px] font-bold" style={{ color: 'var(--text-primary)' }}>{t.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Logout */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-2xl py-3 text-xs font-bold transition-all flex items-center justify-center gap-2"
          style={{
            background: 'rgba(244,63,94,0.08)',
            border: '1px solid rgba(244,63,94,0.25)',
            color: 'var(--rose)',
          }}
        >
          <LogOut size={14} /> Sign Out of DermaPredict
        </button>
      </div>
    </div>
  )
}
