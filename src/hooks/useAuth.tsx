import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { clearUser, readToken, readUser, writeToken, writeUser } from '../utils/appStorage'

export type AuthUser = {
  id: string
  name: string
  email: string
  dob?: string
  gender?: string
  createdAt?: string
  created_at?: string
  remember?: boolean
}

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  login: (email: string, password: string, remember?: boolean) => Promise<AuthUser>
  register: (profile: { name: string; email: string; password: string; dob?: string; gender?: string }, remember?: boolean) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const LOCAL_ACCOUNTS_KEY = 'derma_local_accounts'

function readLocalAccounts(): Record<string, { user: AuthUser; passwordHash: string }> {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ACCOUNTS_KEY) || '{}')
  } catch {
    return {}
  }
}

function writeLocalAccounts(accounts: Record<string, { user: AuthUser; passwordHash: string }>) {
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts))
}

function simpleHash(str: string) {
  let h = 5381
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) ^ str.charCodeAt(i)
  }
  return (h >>> 0).toString(16)
}

// Seed the demo account on first load so auto-fill always works
function seedDemoAccount() {
  const accounts = readLocalAccounts()
  const demoEmail = 'demo@derma.ai'
  if (!accounts[demoEmail]) {
    accounts[demoEmail] = {
      user: {
        id: 'demo-user-001',
        name: 'Demo User',
        email: demoEmail,
        dob: '1990-01-01',
        gender: 'Prefer not to say',
        created_at: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      },
      passwordHash: simpleHash('demopass123'),
    }
    writeLocalAccounts(accounts)
  }
}

async function localLogin(email: string, password: string, remember: boolean): Promise<AuthUser> {
  const accounts = readLocalAccounts()
  const entry = accounts[email.trim().toLowerCase()]
  if (!entry) throw new Error('No account found with this email. Please register first.')
  if (entry.passwordHash !== simpleHash(password)) throw new Error('Incorrect password.')
  const user = { ...entry.user, remember }
  writeUser(user, remember)
  writeToken('local-demo-token', remember)
  return user
}

async function localRegister(
  profile: { name: string; email: string; password: string; dob?: string; gender?: string },
  remember: boolean
): Promise<AuthUser> {
  const accounts = readLocalAccounts()
  const emailKey = profile.email.trim().toLowerCase()
  if (accounts[emailKey]) throw new Error('An account with this email already exists.')
  const user: AuthUser = {
    id: `local-${Date.now()}`,
    name: profile.name.trim(),
    email: emailKey,
    dob: profile.dob || '',
    gender: profile.gender || '',
    created_at: new Date().toISOString(),
    createdAt: new Date().toISOString()
  }
  accounts[emailKey] = { user, passwordHash: simpleHash(profile.password) }
  writeLocalAccounts(accounts)
  writeUser(user, remember)
  writeToken('local-demo-token', remember)
  return user
}

async function apiRequest(path: string, options: RequestInit = {}) {
  const API_BASE = resolveApiBaseUrl()
  const token = readToken()
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  })

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('application/json') ? await response.json() : await response.text()

  if (!response.ok) {
    const message = typeof payload === 'string' ? payload : payload?.message || 'Request failed'
    throw new Error(message)
  }

  return payload
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const staticMode = isStaticDeployment()

  useEffect(() => {
    // Always ensure the demo account exists for quick testing
    seedDemoAccount()

    const persistedUser = readUser() as AuthUser | null
    const persistedToken = readToken() as string | null

    if (persistedToken && persistedUser) {
      setToken(persistedToken)
      setUser(persistedUser)

      // Only validate token against server when NOT in static/GitHub Pages mode
      if (!staticMode && persistedToken !== 'local-demo-token') {
        apiRequest('/api/auth/me')
          .then((payload) => {
            setUser(payload.user)
            writeUser(payload.user, !!persistedUser.remember)
          })
          .catch(() => {
            clearUser()
            setUser(null)
            setToken(null)
          })
      }
      return
    }

    setUser(persistedUser)
    setToken(persistedToken)
  }, [])

  const login = async (email: string, password: string, remember = false) => {
    if (staticMode) {
      const u = await localLogin(email, password, remember)
      setUser(u)
      setToken('local-demo-token')
      return u
    }

    const response = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase(), password })
    })
    setUser(response.user)
    setToken(response.token)
    writeUser(response.user, remember)
    writeToken(response.token, remember)
    return response.user
  }

  const register = async (
    profile: { name: string; email: string; password: string; dob?: string; gender?: string },
    remember = false
  ) => {
    if (staticMode) {
      const u = await localRegister(profile, remember)
      setUser(u)
      setToken('local-demo-token')
      return u
    }

    const response = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        ...profile,
        email: profile.email.trim().toLowerCase(),
        name: profile.name.trim()
      })
    })
    setUser(response.user)
    setToken(response.token)
    writeUser(response.user, remember)
    writeToken(response.token, remember)
    return response.user
  }

  const logout = async () => {
    try {
      if (token && !staticMode && token !== 'local-demo-token') {
        await apiRequest('/api/auth/logout', { method: 'POST' })
      }
    } catch {
      // ignore logout failures
    }
    setUser(null)
    setToken(null)
    clearUser()
  }

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, login, register, logout }),
    [user, token]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}