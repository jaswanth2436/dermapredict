import React from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import BottomNav from '../components/BottomNav'
import Header from '../components/Header'

export default function Layout() {
  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-base)' }}>
      <div
        className="flex w-full overflow-hidden"
        style={{
          background: 'transparent',
          minHeight: '100vh',
        }}
      >
        <Sidebar />
        <div
          className="flex-1 flex flex-col min-w-0"
          style={{
            background: `
              radial-gradient(ellipse 80% 50% at 15% 0%, rgba(0,229,204,0.05) 0%, transparent 50%),
              radial-gradient(ellipse 60% 50% at 85% 100%, rgba(124,92,255,0.06) 0%, transparent 50%),
              var(--bg-surface)
            `,
          }}
        >
          <Header />
          <main className="flex-1 p-4 md:p-6 xl:p-8 overflow-auto">
            <Outlet />
          </main>
          <BottomNav />
        </div>
      </div>
    </div>
  )
}
