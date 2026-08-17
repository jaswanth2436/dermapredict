import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { readUser } from '../utils/appStorage'
import { Zap } from 'lucide-react'

export default function Splash() {
  const nav = useNavigate()
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState(0)

  const phases = ['Initializing AI Engine...', 'Loading Models...', 'Ready']

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100
        return p + 4
      })
    }, 60)

    const phaseT1 = setTimeout(() => setPhase(1), 500)
    const phaseT2 = setTimeout(() => setPhase(2), 1100)

    const redirectT = setTimeout(() => {
      const currentUser = readUser()
      nav(currentUser ? '/app' : '/login')
    }, 1800)

    return () => {
      clearInterval(interval)
      clearTimeout(phaseT1)
      clearTimeout(phaseT2)
      clearTimeout(redirectT)
    }
  }, [nav])

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{
        background: `
          radial-gradient(ellipse 80% 70% at 20% 10%, rgba(0,229,204,0.14) 0%, transparent 50%),
          radial-gradient(ellipse 70% 60% at 80% 90%, rgba(124,92,255,0.15) 0%, transparent 50%),
          linear-gradient(160deg, #060c1a 0%, #0b1528 60%, #0e1a38 100%)
        `,
      }}
    >
      {/* Ambient particles */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: `${6 + i * 4}px`,
            height: `${6 + i * 4}px`,
            background: i % 2 === 0 ? 'rgba(0,229,204,0.3)' : 'rgba(124,92,255,0.3)',
            left: `${10 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
            animation: `particle-drift ${3 + i * 0.8}s ease-in-out ${i * 0.4}s infinite`,
            filter: 'blur(1px)',
          }}
        />
      ))}

      <div className="flex flex-col items-center text-center max-w-sm w-full animate-fade-in-up">
        {/* Logo Ring */}
        <div className="relative mb-8">
          {/* Outer glow ring */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'transparent',
              border: '2px solid rgba(0,229,204,0.2)',
              width: '96px',
              height: '96px',
              top: '-8px',
              left: '-8px',
              borderRadius: '50%',
              animation: 'pulse-ring 2s ease-out infinite',
            }}
          />
          <div
            className="flex h-20 w-20 items-center justify-center rounded-[28px]"
            style={{
              background: 'linear-gradient(135deg, #00e5cc 0%, #7c5cff 100%)',
              boxShadow: '0 0 40px rgba(0,229,204,0.4), 0 0 80px rgba(124,92,255,0.2)',
            }}
          >
            <Zap size={36} fill="white" className="text-white" />
          </div>
        </div>

        {/* Brand */}
        <div
          className="text-[11px] font-bold uppercase tracking-[0.38em] mb-3"
          style={{ color: 'rgba(0,229,204,0.7)' }}
        >
          Dermatology AI
        </div>
        <h1
          className="text-5xl font-black tracking-tight mb-3"
          style={{
            background: 'linear-gradient(135deg, #e8f0fe, #00e5cc 60%, #7c5cff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          DermaPredict
        </h1>
        <p className="text-sm mb-10" style={{ color: 'var(--text-muted)' }}>
          AI-powered skin disease progression monitoring
        </p>

        {/* Progress */}
        <div className="w-full space-y-3">
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.07)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-100 ease-linear"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #00e5cc, #7c5cff)',
                boxShadow: '0 0 12px rgba(0,229,204,0.5)',
              }}
            />
          </div>
          <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
            {phases[phase]}
          </div>
        </div>
      </div>
    </div>
  )
}
