import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Eye, EyeOff, Zap, Lock, Mail, X, CheckCircle2, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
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

  // Quick fill demo credentials for effortless testing
  const fillDemo = () => {
    setEmail('demo@derma.ai')
    setPassword('demopass123')
    setError('')
  }

  return (
    <div className="auth-shell min-h-[100dvh] flex items-center justify-center p-3 sm:p-6 md:p-8">
      <div
        className="w-full max-w-[420px] md:max-w-4xl overflow-hidden rounded-2xl sm:rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.35)] transition-all"
        style={{
          border: '1px solid var(--glass-border)',
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(24px)',
        }}
      >
        <div className="grid md:grid-cols-[1fr_1.1fr]">
          {/* Left panel — Desktop Brand Showcase */}
          <div
            className="hidden md:flex flex-col justify-between p-8 lg:p-10"
            style={{
              background: 'linear-gradient(145deg, var(--teal-dim) 0%, var(--violet-dim) 60%, var(--bg-surface) 100%)',
              borderRight: '1px solid var(--glass-border)',
            }}
          >
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{
                    background: 'linear-gradient(135deg, var(--teal), var(--violet))',
                    boxShadow: '0 0 20px var(--teal-dim)',
                  }}
                >
                  <Zap size={20} fill="white" className="text-white" />
                </div>
                <div>
                  <div className="text-[9px] font-extrabold uppercase tracking-[0.25em]" style={{ color: 'var(--teal)' }}>
                    Clinical AI
                  </div>
                  <div className="text-base font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
                    DermaPredict
                  </div>
                </div>
              </div>

              <h1 className="text-2xl lg:text-3xl font-black tracking-tight leading-snug mb-3" style={{ color: 'var(--text-primary)' }}>
                Next-Gen AI<br />Skin Intelligence.
              </h1>
              <p className="text-xs lg:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Continuous lesion progression monitoring, real-time risk stratification, and automated clinical reports.
              </p>
            </div>

            <div className="space-y-2.5 my-6">
              {[
                { title: 'Computer Vision Analysis', desc: 'Precise lesion boundary & ABCDE morphological metrics.' },
                { title: 'Progression Timeline', desc: 'Delta shifts, risk scores, and trend comparisons.' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl p-3.5"
                  style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}
                >
                  <div className="font-bold text-xs mb-0.5" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </div>
                  <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {item.desc}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
              <span>Research decision-support prototype (Privacy-first).</span>
            </div>
          </div>

          {/* Right panel — Form */}
          <div className="p-5 sm:p-7 md:p-9 flex flex-col justify-center" style={{ background: 'var(--bg-surface)' }}>
            {/* Mobile Header */}
            <div className="mb-5 sm:mb-6 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1" style={{ color: 'var(--teal)' }}>
                  Secure Access
                </div>
                <h2 className="text-xl sm:text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                  Sign In
                </h2>
              </div>
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl md:hidden"
                style={{
                  background: 'linear-gradient(135deg, var(--teal), var(--violet))',
                  boxShadow: '0 0 14px var(--teal-dim)',
                }}
              >
                <Zap size={18} fill="white" className="text-white" />
              </div>
            </div>

            {error && (
              <div
                className="mb-4 rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 animate-shake"
                style={{
                  background: 'rgba(244,63,94,0.12)',
                  border: '1px solid rgba(244,63,94,0.25)',
                  color: 'var(--rose)',
                }}
              >
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={submit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="email"
                    id="login-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="auth-input w-full rounded-xl pl-10 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm transition-all"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type={showPw ? 'text' : 'password'}
                    id="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input w-full rounded-xl pl-10 pr-10 py-2.5 sm:py-3 text-xs sm:text-sm transition-all"
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-slate-500/10 transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none" style={{ color: 'var(--text-secondary)' }}>
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-3.5 w-3.5 rounded cursor-pointer"
                    style={{ accentColor: 'var(--teal)' }}
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email)
                    setForgotSent(false)
                    setShowForgotModal(true)
                  }}
                  className="font-semibold transition-colors hover:underline cursor-pointer"
                  style={{ color: 'var(--teal)' }}
                >
                  Forgot password?
                </button>
              </div>

              <div className="pt-1.5">
                <button
                  type="submit"
                  id="login-submit-btn"
                  disabled={loading}
                  className="w-full rounded-xl py-3 text-xs sm:text-sm font-extrabold premium-button flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.98]"
                  style={{ opacity: loading ? 0.75 : 1 }}
                >
                  <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
                  {!loading && <ArrowRight size={14} />}
                </button>
              </div>
            </form>

            {/* Quick Demo Fill Button */}
            <div className="mt-3.5 pt-3.5 border-t border-slate-700/30 flex items-center justify-between gap-2 text-[11px]">
              <span style={{ color: 'var(--text-muted)' }}>Quick testing?</span>
              <button
                type="button"
                onClick={fillDemo}
                className="px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all hover:brightness-110 cursor-pointer"
                style={{
                  background: 'var(--teal-dim)',
                  color: 'var(--teal)',
                  border: '1px solid var(--glass-border)',
                }}
              >
                <Sparkles size={11} />
                <span>Auto-fill Demo Account</span>
              </button>
            </div>

            <div className="mt-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              Don't have an account?{' '}
              <Link to="/signup" className="font-bold hover:underline" style={{ color: 'var(--teal)' }}>
                Create account
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div
            className="w-full max-w-sm rounded-2xl p-6 relative shadow-2xl"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--glass-border-strong)' }}
          >
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className="text-lg font-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Reset Password
            </h3>
            <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
              Enter your registered email address to receive reset instructions.
            </p>

            {forgotSent ? (
              <div
                className="rounded-xl p-4 text-center space-y-2.5"
                style={{ background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.3)' }}
              >
                <CheckCircle2 size={28} className="mx-auto text-emerald-400" />
                <div className="text-xs font-bold text-emerald-400">Password Reset Sent</div>
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  If an account exists for <span className="font-semibold text-white">{forgotEmail}</span>, instructions have been sent.
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="mt-2 w-full py-2 rounded-xl text-xs font-bold premium-button cursor-pointer"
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
                className="space-y-3.5"
              >
                <div>
                  <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="auth-input w-full rounded-xl px-3.5 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-bold premium-button shadow-lg cursor-pointer"
                >
                  Send Reset Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

