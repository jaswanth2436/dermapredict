import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState('')
  const [consent, setConsent] = useState(false)
  const { register } = useAuth()
  const nav = useNavigate()

  async function submit(e: React.FormEvent) {
    e.preventDefault()

    if (!name.trim()) {
      alert('Please enter your full name')
      return
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      alert('Please enter a valid email address')
      return
    }

    if (password.length < 6) {
      alert('Password must be at least 6 characters long')
      return
    }

    if (password !== confirm) {
      alert('Passwords do not match')
      return
    }

    if (!consent) {
      alert('Consent is required for this prototype')
      return
    }

    try {
      await register({ name, email: normalizedEmail, password, dob, gender }, true)
      nav('/app')
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Account creation failed')
    }
  }

  return (
    <div className="auth-shell min-h-screen flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/10 bg-white/5 shadow-[0_30px_90px_rgba(0,0,0,0.35)] backdrop-blur-sm">
        <div className="grid md:grid-cols-[1fr_1.1fr]">
          <div className="hidden md:flex flex-col justify-between bg-[radial-gradient(circle_at_bottom_left,_rgba(109,220,205,0.25),_transparent_20%),linear-gradient(145deg,_rgba(7,31,39,0.95),_rgba(18,50,66,0.92))] p-10 text-white">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200">Create account</div>
              <h1 className="mt-6 text-4xl font-black tracking-tight">Build a patient-first care profile.</h1>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-sky-100/90 backdrop-blur-sm">
              Securely start monitoring lesion progression with a clean, structured profile built for educational and research use.
            </div>
          </div>

          <div className="auth-panel w-full p-6 md:p-10">
            <div className="mb-8 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">Start monitoring</div>
                <h2 className="mt-2 text-3xl font-black text-slate-900">Sign Up</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1db7b2] to-[#73c8ff] shadow-lg shadow-cyan-500/20">
                <img src="/assets/logo.svg" alt="logo" className="h-6 w-6" />
              </div>
            </div>

            <form onSubmit={submit} className="grid grid-cols-1 gap-4">
              <input
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="auth-input w-full rounded-2xl px-4 py-3 text-slate-800 outline-none focus:border-teal-400"
              />
              <input
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="auth-input w-full rounded-2xl px-4 py-3 text-slate-800 outline-none focus:border-teal-400"
              />
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  placeholder="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="auth-input w-full rounded-2xl px-4 py-3 text-slate-800 outline-none focus:border-teal-400"
                />
                <input
                  placeholder="Confirm password"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="auth-input w-full rounded-2xl px-4 py-3 text-slate-800 outline-none focus:border-teal-400"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="auth-input w-full rounded-2xl px-4 py-3 text-slate-800 outline-none focus:border-teal-400"
                />
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="auth-select w-full rounded-2xl px-4 py-3 text-slate-800 outline-none focus:border-teal-400"
                >
                  <option value="">Gender (optional)</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select>
              </div>

              <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 text-sm text-slate-600">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600" />
                I consent to use this anonymized data for research and educational purposes.
              </label>

              <div className="pt-2">
                <button type="submit" className="premium-button w-full rounded-2xl px-4 py-3 text-base font-semibold">
                  Create account
                </button>
              </div>
            </form>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-500">
              Privacy: Do not upload identifiable patient information. This prototype stores only minimal session metadata for demo purposes.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
