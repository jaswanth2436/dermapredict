import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const { login } = useAuth()
  const nav = useNavigate()

  async function submit(e: React.FormEvent) {
    e.preventDefault()

    if (!email.trim() || !password.trim()) {
      alert('Enter both email and password')
      return
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      alert('Please enter a valid email address')
      return
    }

    if (password.length < 6) {
      alert('Password must contain at least 6 characters')
      return
    }

    try {
      await login(normalizedEmail, password, remember)
      nav('/app')
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Login failed')
    }
  }

  return (
    <div className="auth-shell min-h-screen flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/10 bg-white/5 shadow-[0_30px_90px_rgba(0,0,0,0.35)] backdrop-blur-sm">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="hidden md:flex flex-col justify-between bg-[radial-gradient(circle_at_top_left,_rgba(110,214,230,0.25),_transparent_25%),linear-gradient(145deg,_rgba(9,34,45,0.96),_rgba(19,51,67,0.9))] p-10 text-white">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200">Dermatology AI</div>
              <h1 className="mt-6 text-4xl font-black tracking-tight">A calmer way to monitor skin health.</h1>
            </div>

            <div className="mt-10 space-y-4 text-sm text-sky-100/90">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <div className="font-semibold text-white">Clinical review</div>
                <div className="mt-1">Track lesion changes with structured progress insight and patient-friendly monitoring.</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <div className="font-semibold text-white">Research readiness</div>
                <div className="mt-1">AI-assisted insights built for educational and research workflows, not a diagnosis tool.</div>
              </div>
            </div>
          </div>

          <div className="auth-panel w-full p-6 md:p-10">
            <div className="mb-8 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">Welcome back</div>
                <h2 className="mt-2 text-3xl font-black text-slate-900">Login</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1db7b2] to-[#73c8ff] shadow-lg shadow-cyan-500/20">
                <img src="/assets/logo.svg" alt="logo" className="h-6 w-6" />
              </div>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="auth-input w-full rounded-2xl px-4 py-3 text-slate-800 outline-none ring-0 placeholder:text-slate-400 focus:border-teal-400"
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="auth-input w-full rounded-2xl px-4 py-3 text-slate-800 outline-none ring-0 placeholder:text-slate-400 focus:border-teal-400"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-teal-600" />
                  Remember me
                </label>
                <a className="font-medium text-teal-700 hover:text-teal-800" href="#">Forgot password?</a>
              </div>

              <div className="pt-2">
                <button type="submit" className="premium-button w-full rounded-2xl px-4 py-3 text-base font-semibold">
                  Login to dashboard
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-sm text-slate-600">
              Don’t have an account? <Link to="/signup" className="font-semibold text-teal-700">Sign up</Link>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-500">
              Privacy: This prototype stores minimal browser data for demonstration only.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
