import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Eye, EyeOff, Zap, User, Mail, Lock, Calendar, ArrowRight, ShieldCheck } from 'lucide-react'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState('')
  const [consent, setConsent] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const nav = useNavigate()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!name.trim()) { setError('Please enter your full name.'); return }

    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    if (!consent) { setError('Consent is required to continue.'); return }

    setLoading(true)
    try {
      await register({ name, email: normalizedEmail, password, dob, gender }, true)
      nav('/app')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Account creation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'auth-input w-full rounded-xl px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm'

  return (
    <div className="auth-shell min-h-[100dvh] flex items-center justify-center p-3 sm:p-6 md:p-8">
      <div
        className="w-full max-w-[440px] md:max-w-4xl overflow-hidden rounded-2xl sm:rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.35)] transition-all"
        style={{ border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', backdropFilter: 'blur(24px)' }}
      >
        <div className="grid md:grid-cols-[1fr_1.15fr]">
          {/* Left Panel */}
          <div
            className="hidden md:flex flex-col justify-between p-8 lg:p-10"
            style={{
              background: 'linear-gradient(145deg, var(--violet-dim) 0%, var(--teal-dim) 60%, var(--bg-surface) 100%)',
              borderRight: '1px solid var(--glass-border)',
            }}
          >
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{ background: 'linear-gradient(135deg, var(--violet), var(--teal))', boxShadow: '0 0 20px var(--violet-dim)' }}>
                  <Zap size={20} fill="white" className="text-white" />
                </div>
                <div>
                  <div className="text-[9px] font-extrabold uppercase tracking-[0.25em]" style={{ color: 'var(--violet)' }}>Create Account</div>
                  <div className="text-base font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>DermaPredict</div>
                </div>
              </div>

              <h1 className="text-2xl lg:text-3xl font-black tracking-tight leading-snug mb-3" style={{ color: 'var(--text-primary)' }}>
                Build a patient-first<br />care profile.
              </h1>
              <p className="text-xs lg:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Securely start monitoring lesion progression with a structured profile built for educational research.
              </p>
            </div>

            <div className="rounded-xl p-3.5"
              style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}>
              <div className="text-[11px] leading-relaxed flex items-start gap-2" style={{ color: 'var(--text-muted)' }}>
                <ShieldCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Your data is stored locally in your browser. No identifying health data is transmitted to external servers.</span>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="p-5 sm:p-7 md:p-9 flex flex-col justify-center" style={{ background: 'var(--bg-surface)' }}>
            <div className="mb-4 sm:mb-5 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1" style={{ color: 'var(--violet)' }}>
                  New Account
                </div>
                <h2 className="text-xl sm:text-2xl font-black" style={{ color: 'var(--text-primary)' }}>Sign Up</h2>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl md:hidden"
                style={{ background: 'linear-gradient(135deg, var(--violet), var(--teal))', boxShadow: '0 0 14px var(--violet-dim)' }}>
                <Zap size={18} fill="white" className="text-white" />
              </div>
            </div>

            {error && (
              <div className="mb-3.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)', color: 'var(--rose)' }}>
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-3">
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input id="signup-name" placeholder="Full name" value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`${inputCls} pl-10`} />
              </div>

              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input id="signup-email" type="email" placeholder="Email address" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputCls} pl-10`} autoComplete="email" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input id="signup-password" type={showPw ? 'text' : 'password'} placeholder="Password (min 6)"
                    value={password} onChange={(e) => setPassword(e.target.value)}
                    className={`${inputCls} pl-10 pr-9`} autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                    {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input type="password" placeholder="Confirm password"
                    value={confirm} onChange={(e) => setConfirm(e.target.value)}
                    className={`${inputCls} pl-10`} autoComplete="new-password" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="relative">
                  <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input type="date" value={dob} onChange={(e) => setDob(e.target.value)}
                    className={`${inputCls} pl-10`} />
                </div>
                <select value={gender} onChange={(e) => setGender(e.target.value)}
                  className="auth-select w-full rounded-xl px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)' }}>
                  <option value="" style={{ background: 'var(--bg-surface)' }}>Gender (optional)</option>
                  <option style={{ background: 'var(--bg-surface)' }}>Female</option>
                  <option style={{ background: 'var(--bg-surface)' }}>Male</option>
                  <option style={{ background: 'var(--bg-surface)' }}>Other</option>
                  <option style={{ background: 'var(--bg-surface)' }}>Prefer not to say</option>
                </select>
              </div>

              <label
                className="flex items-start gap-2.5 rounded-xl p-2.5 cursor-pointer text-[11px] leading-relaxed select-none"
                style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
              >
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 rounded cursor-pointer" style={{ accentColor: 'var(--teal)', flexShrink: 0 }} />
                <span>I consent to anonymized data use for research and educational purposes only.</span>
              </label>

              <div className="pt-1">
                <button
                  type="submit"
                  id="signup-submit-btn"
                  disabled={loading}
                  className="w-full rounded-xl py-3 text-xs sm:text-sm font-extrabold premium-button flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.98]"
                  style={{ opacity: loading ? 0.75 : 1 }}
                >
                  <span>{loading ? 'Creating account...' : 'Create Account'}</span>
                  {!loading && <ArrowRight size={14} />}
                </button>
              </div>
            </form>

            <div className="mt-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-bold hover:underline" style={{ color: 'var(--teal)' }}>Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

