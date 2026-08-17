import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Eye, EyeOff, Zap, Lock, Mail } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const nav = useNavigate()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.')
      return
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      await login(normalizedEmail, password, remember)
      nav('/app')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell min-h-screen flex items-center justify-center p-4 md:p-8">
      <div
        className="w-full max-w-5xl overflow-hidden rounded-[32px] shadow-[0_40px_80px_rgba(0,0,0,0.5)]"
        style={{ border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(6,12,26,0.6)', backdropFilter: 'blur(4px)' }}
      >
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          {/* Left panel */}
          <div
            className="hidden md:flex flex-col justify-between p-10 text-white"
            style={{
              background: 'linear-gradient(145deg, rgba(0,229,204,0.12) 0%, rgba(124,92,255,0.1) 50%, rgba(6,12,26,0.95) 100%)',
              borderRight: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ background: 'linear-gradient(135deg, #00e5cc, #7c5cff)', boxShadow: '0 0 24px rgba(0,229,204,0.3)' }}>
                  <Zap size={22} fill="white" className="text-white" />
                </div>
                <div>
                  <div className="text-[9px] font-bold uppercase tracking-[0.3em]" style={{ color: 'rgba(0,229,204,0.7)' }}>Clinical AI</div>
                  <div className="text-base font-extrabold">DermaPredict</div>
                </div>
              </div>

              <h1 className="text-3xl font-black tracking-tight leading-tight mb-4">
                A calmer way to<br />monitor skin health.
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
                AI-powered lesion tracking with clinical-grade progress reports and ABCDE analysis.
              </p>
            </div>

            <div className="space-y-3 mt-8">
              {[
                { title: 'Computer Vision Analysis', desc: 'Track lesion changes with structured AI insights.' },
                { title: 'Research Ready', desc: 'Educational prototype — not a diagnosis tool.' },
              ].map((item) => (
                <div key={item.title}
                  className="rounded-2xl p-4"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div className="font-bold text-sm mb-1">{item.title}</div>
                  <div className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right panel — form */}
          <div
            className="p-6 md:p-10"
            style={{ background: 'rgba(11,21,40,0.92)', backdropFilter: 'blur(20px)' }}
          >
            <div className="mb-8 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-2" style={{ color: 'rgba(0,229,204,0.7)' }}>
                  Welcome back
                </div>
                <h2 className="text-2xl font-black" style={{ color: '#e8f0fe' }}>Sign In</h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{ background: 'linear-gradient(135deg, #00e5cc, #7c5cff)', boxShadow: '0 0 16px rgba(0,229,204,0.25)' }}>
                <Zap size={18} fill="white" className="text-white" />
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-xl px-4 py-3 text-xs font-semibold"
                style={{ background: 'rgba(255,94,126,0.12)', border: '1px solid rgba(255,94,126,0.25)', color: '#ff8fa8' }}>
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: '#9aaac8' }}>Email Address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#5a6b88' }} />
                  <input
                    type="email"
                    id="login-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="auth-input w-full rounded-xl pl-10 pr-4 py-3 text-sm"
                    placeholder="you@example.com"
                    autoComplete="email"
                    style={{ color: '#e8f0fe', borderRadius: '12px' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: '#9aaac8' }}>Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#5a6b88' }} />
                  <input
                    type={showPw ? 'text' : 'password'}
                    id="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input w-full rounded-xl pl-10 pr-11 py-3 text-sm"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    style={{ color: '#e8f0fe', borderRadius: '12px' }}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: '#5a6b88' }}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer" style={{ color: '#9aaac8' }}>
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded" style={{ accentColor: '#00e5cc' }} />
                  Remember me
                </label>
                <a className="font-semibold transition-colors" href="#" style={{ color: '#00e5cc' }}>Forgot password?</a>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  id="login-submit-btn"
                  disabled={loading}
                  className="w-full rounded-xl py-3.5 text-sm font-extrabold premium-button transition-all"
                  style={{ color: '#060c1a', opacity: loading ? 0.7 : 1 }}
                >
                  {loading ? 'Signing in...' : 'Sign In to Dashboard'}
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-xs" style={{ color: '#5a6b88' }}>
              Don't have an account?{' '}
              <Link to="/signup" className="font-bold" style={{ color: '#00e5cc' }}>
                Create account
              </Link>
            </div>

            <div className="mt-5 rounded-xl p-3 text-[10px] text-center"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#5a6b88' }}>
              Privacy: Prototype stores minimal browser data for demonstration only.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
