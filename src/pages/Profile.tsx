import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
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

  function handleLogout() {
    logout()
    nav('/login')
  }

  const joinDate = (() => {
    const raw = user?.created_at || user?.createdAt
    if (!raw) return 'N/A'
    try { return new Date(raw).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) }
    catch { return 'N/A' }
  })()

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  const stats = [
    { label: 'Total Scans', value: String(totalScans), icon: Camera, color: 'var(--teal)' },
    { label: 'Day Streak', value: '7', icon: Flame, color: 'var(--amber)' },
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
            { icon: Calendar, label: 'Date of Birth', value: user?.dob || 'Not provided' },
            { icon: Shield, label: 'Gender', value: user?.gender || 'Not provided' },
            { icon: Calendar, label: 'Member Since', value: joinDate },
          ].map((field) => (
            <div
              key={field.label}
              className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
                style={{ background: 'var(--teal-dim)', color: 'var(--teal)' }}>
                <field.icon size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {field.label}
                </div>
                <div className="text-sm font-semibold mt-0.5 truncate" style={{ color: 'var(--text-primary)' }}>
                  {field.value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Age-Adaptive Interface Mode Card */}
      <div className="premium-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">{activeAgeConfig.icon}</span>
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Age-Adaptive Interface Mode
              </h3>
            </div>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              DermaPredict automatically customizes visual tone, clinical terminology, and health priorities
            </p>
          </div>
          <span
            className="text-[11px] font-extrabold px-3 py-1 rounded-full shrink-0"
            style={{ background: activeAgeConfig.badgeBg, color: activeAgeConfig.accentColor, border: `1px solid ${activeAgeConfig.accentColor}40` }}
          >
            {activeAgeConfig.label}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(Object.keys(AGE_CONFIGS) as AgeMode[]).map((modeKey) => {
            const conf = AGE_CONFIGS[modeKey]
            const isSelected = ageMode === modeKey
            return (
              <button
                key={modeKey}
                type="button"
                onClick={() => setAgeMode(modeKey)}
                className="text-left p-3.5 rounded-2xl transition-all relative overflow-hidden"
                style={isSelected ? {
                  background: conf.badgeBg,
                  border: `2px solid ${conf.accentColor}`,
                  boxShadow: `0 0 16px ${conf.accentColor}25`
                } : {
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--glass-border)',
                }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-lg">{conf.icon}</span>
                  <div className="font-bold text-xs" style={{ color: isSelected ? conf.accentColor : 'var(--text-primary)' }}>
                    {conf.label}
                  </div>
                  <span className="text-[10px] ml-auto font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--bg-card)', color: 'var(--text-muted)' }}>
                    {conf.ageRange}
                  </span>
                </div>
                <div className="text-[11px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                  {conf.tagline}
                </div>
              </button>
            )
          })}
        </div>

        <div
          className="rounded-2xl p-3 text-xs"
          style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}
        >
          <div className="font-bold text-[11px] uppercase tracking-wider mb-1.5" style={{ color: activeAgeConfig.accentColor }}>
            Target Focus Areas for {activeAgeConfig.label}:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeAgeConfig.focusAreas.map((area) => (
              <span
                key={area}
                className="text-[11px] px-2.5 py-1 rounded-lg font-medium"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                ✓ {area}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Fitzpatrick Skin Type */}
      <div className="premium-card rounded-3xl p-6 space-y-4">
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            Fitzpatrick Skin Type
          </h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Used to calibrate UV sensitivity and AI model parameters
          </p>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {FITZPATRICK_TYPES.map((ft) => (
            <button
              key={ft.id}
              onClick={() => setSkinType(ft.id)}
              className="flex flex-col items-center gap-1.5 rounded-xl p-2.5 transition-all"
              style={skinType === ft.id ? {
                background: 'var(--teal-dim)',
                border: '1px solid var(--teal)',
                transform: 'scale(1.04)',
              } : {
                background: 'var(--bg-subtle)',
                border: '1px solid var(--glass-border)',
              }}
            >
              <div
                className="h-8 w-8 rounded-full shadow-sm"
                style={{ background: ft.color, border: skinType === ft.id ? '2px solid var(--teal)' : '2px solid var(--glass-border)' }}
              />
              <div className="text-[9px] font-bold" style={{ color: skinType === ft.id ? 'var(--teal)' : 'var(--text-muted)' }}>
                {ft.label}
              </div>
            </button>
          ))}
        </div>
        <div className="text-[11px] px-2" style={{ color: 'var(--text-muted)' }}>
          Selected: <span style={{ color: 'var(--teal)', fontWeight: 700 }}>{FITZPATRICK_TYPES[skinType - 1]?.desc}</span>
        </div>
      </div>

      {/* Medical History */}
      {editing && (
        <div className="premium-card rounded-3xl p-6 space-y-4">
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Medical History Notes</h3>
          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold block mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Known Allergies
              </label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g., Penicillin, Latex..."
                className="input-dark w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold block mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Skin History / Notes
              </label>
              <textarea
                value={historyNotes}
                onChange={(e) => setHistoryNotes(e.target.value)}
                placeholder="Previous conditions, treatments, medications..."
                rows={3}
                className="input-dark w-full rounded-xl px-4 py-2.5 text-sm resize-none"
              />
            </div>
            <button
              onClick={() => setEditing(false)}
              className="w-full rounded-xl py-2.5 text-sm font-bold premium-button shadow-md"
            >
              <Save size={15} className="inline mr-2" />
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Logout */}
      <button
        type="button"
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition-all"
        style={{
          background: 'rgba(255,94,126,0.08)',
          border: '1px solid rgba(255,94,126,0.25)',
          color: 'var(--rose)',
        }}
      >
        <LogOut size={17} />
        Sign Out
      </button>
    </div>
  )
}
