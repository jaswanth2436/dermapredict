import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { resolveApiBaseUrl } from '../config/api'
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

const API_BASE = resolveApiBaseUrl()
const AuthContext = createContext<AuthContextValue | null>(null)

async function apiRequest(path: string, options: RequestInit = {}) {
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

  useEffect(() => {
    const persistedUser = readUser() as AuthUser | null
    const persistedToken = readToken() as string | null

    if (persistedToken && persistedUser) {
      setToken(persistedToken)
      setUser(persistedUser)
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
      return
    }

    setUser(persistedUser)
    setToken(persistedToken)
  }, [])

  const login = async (email: string, password: string, remember = false) => {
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
      if (token) {
        await apiRequest('/api/auth/logout', { method: 'POST' })
      }
    } catch {
      // ignore logout failures in demo mode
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