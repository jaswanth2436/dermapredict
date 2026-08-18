import React, { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import BottomNav from '../components/BottomNav'
import Header from '../components/Header'
import { useTheme } from '../hooks/useTheme'
import { useAgeMode } from '../hooks/useAgeMode'

export default function Layout() {
  const { theme } = useTheme()
  const { ageMode } = useAgeMode()

  // Apply theme and age-mode class to documentElement so CSS vars cascade correctly
  useEffect(() => {
    document.documentElement.className = `${theme === 'dark' ? 'theme-dark' : 'theme-light'} age-mode-${ageMode}`
  }, [theme, ageMode])

  const isDark = theme === 'dark'

  return (
    <div
      className="min-h-screen flex"
      style={{ background: 'var(--bg-base)', transition: 'background 0.3s ease' }}
    >
      <div className="flex w-full overflow-hidden" style={{ minHeight: '100vh' }}>
        <Sidebar />
        <div
          className="flex-1 flex flex-col min-w-0"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse 60% 50% at 15% 0%, rgba(0,229,204,0.04) 0%, transparent 50%), var(--bg-surface)'
              : 'var(--bg-surface)',
            transition: 'background 0.3s ease',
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
