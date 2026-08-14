import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { readUser } from '../utils/appStorage'

export default function Splash() {
  const nav = useNavigate()
  useEffect(() => {
    const t = setTimeout(() => {
      const currentUser = readUser()
      nav(currentUser ? '/app' : '/login')
    }, 1600)
    return () => clearTimeout(t)
  }, [nav])

  return (
    <div className="auth-shell min-h-screen flex items-center justify-center p-6">
      <div className="auth-panel w-full max-w-xl rounded-[32px] p-8 text-center text-slate-800 md:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[28px] bg-gradient-to-br from-[#1db7b2] to-[#73c8ff] shadow-2xl shadow-cyan-500/30">
          <img src="/assets/logo.svg" alt="logo" className="h-10 w-10" />
        </div>
        <div className="mt-7 text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-400">Dermatology AI</div>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900 md:text-5xl">DermaPredict</h1>
        <p className="mt-4 text-base text-slate-600 md:text-lg">
          AI-assisted skin disease progression monitoring for smarter, calmer clinical follow-up.
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#1db7b2] shadow-lg shadow-teal-400/50" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#73c8ff] shadow-lg shadow-sky-400/50" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#a7d7ff] shadow-lg shadow-sky-200/50" />
        </div>
      </div>
    </div>
  )
}
