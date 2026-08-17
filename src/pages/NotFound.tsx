import React from 'react'
import { Link } from 'react-router-dom'
import { Home, AlertTriangle } from 'lucide-react'

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: 'var(--bg-base)' }}
    >
      <div className="text-center space-y-6 max-w-md animate-fade-in-up">
        <div
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px]"
          style={{
            background: 'rgba(255,181,71,0.12)',
            border: '1px solid rgba(255,181,71,0.25)',
          }}
        >
          <AlertTriangle size={40} style={{ color: '#ffb547' }} />
        </div>
        <div>
          <div
            className="text-8xl font-black"
            style={{
              background: 'linear-gradient(135deg, var(--teal), var(--violet))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            404
          </div>
          <h1 className="mt-3 text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
            Page Not Found
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <Link
          to="/app"
          className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold premium-button"
          style={{ color: '#060c1a' }}
        >
          <Home size={16} /> Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
