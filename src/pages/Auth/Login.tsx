import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Eye, EyeOff, Zap, Lock, Mail, X, CheckCircle2 } from 'lucide-react'
import InstallPrompt from '../../components/InstallPrompt'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForgotModal, setShowForgotModal] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSent, setForgotSent] = useState(false)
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
        className="w-full max-w-5xl overflow-hidden rounded-[32px] shadow-[0_40px_80px_rgba(0,0,0,0.35)]"
        style={{ border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', backdropFilter: 'blur(20px)' }}
      >
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          {/* Left panel */}
          <div
            className="hidden md:flex flex-col justify-between p-10"
            style={{
              background: 'linear-gradient(145deg, var(--teal-dim) 0%, var(--violet-dim) 50%, var(--bg-surface) 100%)',
              borderRight: '1px solid var(--glass-border)',
            }}
          >
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ background: 'linear-gradient(135deg, var(--teal), var(--violet))', boxShadow: '0 0 24px var(--teal-dim)' }}>
                  <Zap size={22} fill="white" className="text-white" />
                </div>
                <div>
                  <div className="text-[9px] font-bold uppercase tracking-[0.3em]" style={{ color: 'var(--teal)' }}>Clinical AI</div>
                  <div className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>DermaPredict</div>
                </div>
              </div>

              <h1 className="text-3xl font-black tracking-tight leading-tight mb-4" style={{ color: 'var(--text-primary)' }}>
                A calmer way to<br />monitor skin health.
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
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
                  style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}>
                  <div className="font-bold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{item.title}</div>
                  <div className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right panel — form */}
          <div
            className="p-6 md:p-10"
            style={{ background: 'var(--bg-surface)' }}
          >
            <div className="mb-8 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-2" style={{ color: 'var(--teal)' }}>
                  Welcome back
                </div>
                <h2 className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>Sign In</h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{ background: 'linear-gradient(135deg, var(--teal), var(--violet))', boxShadow: '0 0 16px var(--teal-dim)' }}>
                <Zap size={18} fill="white" className="text-white" />
              </div>
            </div>

            {/* PWA Install Button - Visible on Login and adapts to installed status */}
            <div className="mb-6">
              <InstallPrompt />
            </div>

            {error && (
              <div className="mb-4 rounded-xl px-4 py-3 text-xs font-semibold"
                style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)', color: 'var(--rose)' }}>
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email Address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    id="login-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="auth-input w-full rounded-xl pl-10 pr-4 py-3 text-sm"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type={showPw ? 'text' : 'password'}
                    id="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input w-full rounded-xl pl-10 pr-11 py-3 text-sm"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: 'var(--text-muted)' }}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded" style={{ accentColor: 'var(--teal)' }} />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email)
                    setForgotSent(false)
                    setShowForgotModal(true)
                  }}
                  className="font-semibold transition-colors hover:underline"
                  style={{ color: 'var(--teal)' }}
                >
                  Forgot password?
                </button>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  id="login-submit-btn"
                  disabled={loading}
                  className="w-full rounded-xl py-3.5 text-sm font-extrabold premium-button transition-all cursor-pointer"
                  style={{ opacity: loading ? 0.7 : 1 }}
                >
                  {loading ? 'Signing in...' : 'Sign In to Dashboard'}
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              Don't have an account?{' '}
              <Link to="/signup" className="font-bold" style={{ color: 'var(--teal)' }}>
                Create account
              </Link>
            </div>

            <div className="mt-5 rounded-xl p-3 text-[10px] text-center"
              style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
              Privacy: Prototype stores minimal browser data for demonstration only.
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in-up">
          <div
            className="w-full max-w-md rounded-3xl p-6 relative shadow-2xl"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--glass-border-strong)' }}
          >
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Reset Your Password</h3>
            <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
              Enter your registered email address and we'll send you instructions to reset your account password.
            </p>

            {forgotSent ? (
              <div className="rounded-2xl p-4 text-center space-y-3" style={{ background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
                <CheckCircle2 size={32} className="mx-auto text-emerald-400" />
                <div className="text-sm font-bold text-emerald-400">Password Reset Email Sent!</div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  If an account exists for <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{forgotEmail}</span>, you will receive reset instructions shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="mt-2 w-full py-2.5 rounded-xl text-xs font-bold premium-button"
                >
                  Back to Sign In
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!forgotEmail) return
                  setForgotSent(true)
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email Address</label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="input-dark w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-xs font-bold premium-button shadow-lg"
                >
                  Send Reset Instructions
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
