import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Eye, EyeOff, Zap, User, Mail, Lock, Calendar, Shield } from 'lucide-react'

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

  const inputCls = 'auth-input w-full rounded-xl px-4 py-3 text-sm'
  const inputStyle = { color: '#e8f0fe', borderRadius: '12px' }

  return (
    <div className="auth-shell min-h-screen flex items-center justify-center p-4 md:p-8">
      <div
        className="w-full max-w-5xl overflow-hidden rounded-[32px] shadow-[0_40px_80px_rgba(0,0,0,0.5)]"
        style={{ border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(6,12,26,0.6)', backdropFilter: 'blur(4px)' }}
      >
        <div className="grid md:grid-cols-[1fr_1.15fr]">
          {/* Left */}
          <div
            className="hidden md:flex flex-col justify-between p-10 text-white"
            style={{
              background: 'linear-gradient(145deg, rgba(124,92,255,0.12) 0%, rgba(0,229,204,0.08) 50%, rgba(6,12,26,0.95) 100%)',
              borderRight: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ background: 'linear-gradient(135deg, #7c5cff, #00e5cc)', boxShadow: '0 0 24px rgba(124,92,255,0.3)' }}>
                  <Zap size={22} fill="white" className="text-white" />
                </div>
                <div>
                  <div className="text-[9px] font-bold uppercase tracking-[0.3em]" style={{ color: 'rgba(124,92,255,0.7)' }}>Create Account</div>
                  <div className="text-base font-extrabold">DermaPredict</div>
                </div>
              </div>

              <h1 className="text-3xl font-black tracking-tight leading-tight mb-4">
                Build a patient-first<br />care profile.
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Securely start monitoring lesion progression with a structured profile built for educational research.
              </p>
            </div>

            <div className="mt-8 rounded-2xl p-4"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
                🔐 Your data is stored locally in your browser. No identifying information is sent to external servers in demo mode.
              </div>
            </div>
          </div>

          {/* Right form */}
          <div
            className="p-6 md:p-10"
            style={{ background: 'rgba(11,21,40,0.92)', backdropFilter: 'blur(20px)' }}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1.5" style={{ color: 'rgba(124,92,255,0.7)' }}>
                  New account
                </div>
                <h2 className="text-2xl font-black" style={{ color: '#e8f0fe' }}>Sign Up</h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{ background: 'linear-gradient(135deg, #7c5cff, #00e5cc)', boxShadow: '0 0 16px rgba(124,92,255,0.25)' }}>
                <Zap size={18} fill="white" className="text-white" />
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-xl px-4 py-3 text-xs font-semibold"
                style={{ background: 'rgba(255,94,126,0.12)', border: '1px solid rgba(255,94,126,0.25)', color: '#ff8fa8' }}>
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-3">
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#5a6b88' }} />
                <input id="signup-name" placeholder="Full name" value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`${inputCls} pl-10`} style={inputStyle} />
              </div>

              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#5a6b88' }} />
                <input id="signup-email" type="email" placeholder="Email address" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputCls} pl-10`} style={inputStyle} autoComplete="email" />
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#5a6b88' }} />
                  <input id="signup-password" type={showPw ? 'text' : 'password'} placeholder="Password (min 6 chars)"
                    value={password} onChange={(e) => setPassword(e.target.value)}
                    className={`${inputCls} pl-10 pr-10`} style={inputStyle} autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: '#5a6b88' }}>
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#5a6b88' }} />
                  <input type="password" placeholder="Confirm password"
                    value={confirm} onChange={(e) => setConfirm(e.target.value)}
                    className={`${inputCls} pl-10`} style={inputStyle} autoComplete="new-password" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <div className="relative">
                  <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#5a6b88' }} />
                  <input type="date" value={dob} onChange={(e) => setDob(e.target.value)}
                    className={`${inputCls} pl-10`} style={{ ...inputStyle, colorScheme: 'dark' }} />
                </div>
                <select value={gender} onChange={(e) => setGender(e.target.value)}
                  className="auth-select w-full rounded-xl px-4 py-3 text-sm"
                  style={{ color: gender ? '#e8f0fe' : '#5a6b88', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <option value="" style={{ background: '#0b1528' }}>Gender (optional)</option>
                  <option style={{ background: '#0b1528' }}>Female</option>
                  <option style={{ background: '#0b1528' }}>Male</option>
                  <option style={{ background: '#0b1528' }}>Other</option>
                  <option style={{ background: '#0b1528' }}>Prefer not to say</option>
                </select>
              </div>

              <label
                className="flex items-start gap-3 rounded-xl p-3 cursor-pointer text-xs leading-relaxed"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', color: '#9aaac8' }}
              >
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded" style={{ accentColor: '#00e5cc', flexShrink: 0 }} />
                <span>I consent to anonymized data use for research and educational purposes only.</span>
              </label>

              <div className="pt-1">
                <button
                  type="submit"
                  id="signup-submit-btn"
                  disabled={loading}
                  className="w-full rounded-xl py-3.5 text-sm font-extrabold premium-button"
                  style={{ color: '#060c1a', opacity: loading ? 0.7 : 1 }}
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </div>
            </form>

            <div className="mt-5 text-center text-xs" style={{ color: '#5a6b88' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-bold" style={{ color: '#00e5cc' }}>Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
