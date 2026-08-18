import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Splash from './pages/Splash'
import Login from './pages/Auth/Login'
import Signup from './pages/Auth/Signup'
import Dashboard from './pages/Dashboard'
import NewScan from './pages/NewScan'
import Analysis from './pages/Analysis'
import Result from './pages/Result'
import History from './pages/History'
import Compare from './pages/Compare'
import LesionVisualization from './pages/LesionVisualization'
import Notifications from './pages/Notifications'
import ReportPage from './pages/Report'
import Profile from './pages/Profile'
import AiChat from './pages/AiChat'
import Learn from './pages/Learn'
import NotFound from './pages/NotFound'
import Layout from './layouts/Layout'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'
import { AgeModeProvider } from './hooks/useAgeMode'

function Protected({ children }: { children: JSX.Element }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function PublicOnly({ children }: { children: JSX.Element }) {
  const { user } = useAuth()
  if (user) return <Navigate to="/app" replace />
  return children
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AgeModeProvider>
          <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />

          <Route
            path="/app"
            element={
              <Protected>
                <Layout />
              </Protected>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="new-scan" element={<NewScan />} />
            <Route path="analysis" element={<Analysis />} />
            <Route path="result/:id" element={<Result />} />
            <Route path="lesion/:id" element={<LesionVisualization />} />
            <Route path="history" element={<History />} />
            <Route path="compare" element={<Compare />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="report/:id" element={<ReportPage />} />
            <Route path="profile" element={<Profile />} />
            <Route path="ai-chat" element={<AiChat />} />
            <Route path="learn" element={<Learn />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
        </AgeModeProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
