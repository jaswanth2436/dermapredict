import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { User, Mail, Calendar, Edit3, Save, X, LogOut, Shield, Camera, Flame, Activity, BarChart3 } from 'lucide-react'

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
  const nav = useNavigate()
  const [editing, setEditing] = useState(false)
  const [skinType, setSkinType] = useState(2)
  const [historyNotes, setHistoryNotes] = useState('')
  const [allergies, setAllergies] = useState('')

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
    { label: 'Total Scans', value: '—', icon: Camera, color: '#00e5cc' },
    { label: 'Day Streak', value: '7', icon: Flame, color: '#ffb547' },
    { label: 'Conditions', value: '—', icon: Activity, color: '#7c5cff' },
    { label: 'Risk Score Avg', value: '—', icon: BarChart3, color: '#ff5e7e' },
  ]

  return (
    <div className="max-w-2xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header */}
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: '#00e5cc' }}>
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
          background: 'linear-gradient(135deg, rgba(0,229,204,0.1), rgba(124,92,255,0.08))',
          border: '1px solid rgba(0,229,204,0.2)',
        }}
      >
        {/* Ambient orb */}
        <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(0,229,204,0.1), transparent 70%)' }} />

        <div className="flex items-center gap-5 relative z-10">
          {/* Avatar */}
          <div className="relative">
            <div
              className="h-20 w-20 rounded-[24px] flex items-center justify-center text-2xl font-black"
              style={{
                background: 'linear-gradient(135deg, #00e5cc, #7c5cff)',
                boxShadow: '0 0 32px rgba(0,229,204,0.3)',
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
                style={{ background: 'rgba(0,229,204,0.12)', border: '1px solid rgba(0,229,204,0.25)', color: '#00e5cc' }}
              >
                ✓ Verified Patient
              </span>
            </div>
          </div>

          <button
            onClick={() => setEditing(!editing)}
            className="p-2.5 rounded-xl transition-all shrink-0"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}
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
            style={{ borderColor: `${s.color}20` }}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl mx-auto mb-2"
              style={{ background: `${s.color}15`, color: s.color }}>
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
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
                style={{ background: 'rgba(0,229,204,0.1)', color: '#00e5cc' }}>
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
                background: 'rgba(0,229,204,0.12)',
                border: '1px solid rgba(0,229,204,0.35)',
                transform: 'scale(1.05)',
              } : {
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div
                className="h-8 w-8 rounded-full"
                style={{ background: ft.color, border: skinType === ft.id ? '2px solid #00e5cc' : '2px solid rgba(255,255,255,0.1)' }}
              />
              <div className="text-[9px] font-bold" style={{ color: skinType === ft.id ? '#00e5cc' : 'var(--text-muted)' }}>
                {ft.label}
              </div>
            </button>
          ))}
        </div>
        <div className="text-[11px] px-2" style={{ color: 'var(--text-muted)' }}>
          Selected: <span style={{ color: '#00e5cc' }}>{FITZPATRICK_TYPES[skinType - 1]?.desc}</span>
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
              className="w-full rounded-xl py-2.5 text-sm font-bold premium-button"
              style={{ color: '#060c1a' }}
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
          border: '1px solid rgba(255,94,126,0.2)',
          color: '#ff8fa8',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.background = 'rgba(255,94,126,0.15)'
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.background = 'rgba(255,94,126,0.08)'
        }}
      >
        <LogOut size={17} />
        Sign Out
      </button>
    </div>
  )
}
