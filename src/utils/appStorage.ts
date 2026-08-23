import { AnalysisResult, SkinScan } from '../types'
import { sampleScans } from '../data/sampleData'
import { normalizeSkinScan } from './scanHelper'

export const STORAGE_KEYS = {
  user: 'derma_user',
  token: 'derma_token',
  scanDraft: 'derma_scan_draft',
  scans: 'derma_scan_history',
  results: 'derma_analysis_results',
  notifications: 'derma_notifications'
} as const

function readStorage<T>(storage: Storage | null, key: string, fallback: T): T {
  if (!storage) return fallback
  try {
    const value = storage.getItem(key)
    if (!value) return fallback
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

function writeStorage(storage: Storage | null, key: string, value: unknown) {
  if (!storage) return
  storage.setItem(key, JSON.stringify(value))
}

export function readUser() {
  const sessionUser = readStorage(sessionStorage, STORAGE_KEYS.user, null)
  if (sessionUser) return sessionUser
  return readStorage(localStorage, STORAGE_KEYS.user, null)
}

export function writeUser(user: unknown, remember = false) {
  if (remember) {
    writeStorage(localStorage, STORAGE_KEYS.user, user)
    sessionStorage.removeItem(STORAGE_KEYS.user)
    return
  }
  writeStorage(sessionStorage, STORAGE_KEYS.user, user)
  localStorage.removeItem(STORAGE_KEYS.user)
}

export function readToken() {
  const sessionToken = readStorage(sessionStorage, STORAGE_KEYS.token, null)
  if (sessionToken) return sessionToken
  return readStorage(localStorage, STORAGE_KEYS.token, null)
}

export function writeToken(token: string, remember = false) {
  if (remember) {
    writeStorage(localStorage, STORAGE_KEYS.token, token)
    sessionStorage.removeItem(STORAGE_KEYS.token)
    return
  }
  writeStorage(sessionStorage, STORAGE_KEYS.token, token)
  localStorage.removeItem(STORAGE_KEYS.token)
}

export function clearUser() {
  sessionStorage.removeItem(STORAGE_KEYS.user)
  localStorage.removeItem(STORAGE_KEYS.user)
  sessionStorage.removeItem(STORAGE_KEYS.token)
  localStorage.removeItem(STORAGE_KEYS.token)
  sessionStorage.removeItem(STORAGE_KEYS.scanDraft)
}

export function getActiveUserId(): string | null {
  const user = readUser() as { id?: string; email?: string } | null
  if (!user) return null
  return user.id || (user.email ? user.email.toLowerCase().replace(/[^a-z0-9_-]/g, '_') : null)
}

function isDemoUser(userId?: string | null): boolean {
  if (!userId) {
    const active = readUser() as { id?: string; email?: string } | null
    if (!active) return false
    return active.id === 'demo-user-001' || active.email?.toLowerCase() === 'demo@derma.ai'
  }
  return userId === 'demo-user-001' || userId.toLowerCase().includes('demo')
}

function getUserKey(baseKey: string, userId?: string | null): string {
  const uid = userId || getActiveUserId()
  if (!uid) return baseKey
  return `${baseKey}_${uid}`
}

export function readScanDraft(userId?: string | null) {
  const key = getUserKey(STORAGE_KEYS.scanDraft, userId)
  return readStorage(sessionStorage, key, null) || readStorage(sessionStorage, STORAGE_KEYS.scanDraft, null)
}

export function writeScanDraft(scanDraft: unknown, userId?: string | null) {
  const key = getUserKey(STORAGE_KEYS.scanDraft, userId)
  writeStorage(sessionStorage, key, scanDraft)
}

export function clearScanDraft(userId?: string | null) {
  const key = getUserKey(STORAGE_KEYS.scanDraft, userId)
  sessionStorage.removeItem(key)
  sessionStorage.removeItem(STORAGE_KEYS.scanDraft)
}

export function readScanHistory(userId?: string | null): SkinScan[] {
  const uid = userId || getActiveUserId()
  
  // If no user is logged in, return empty list
  if (!uid) return []

  const key = getUserKey(STORAGE_KEYS.scans, uid)

  // Check sessionStorage first, then localStorage
  const session = readStorage<SkinScan[] | null>(sessionStorage, key, null)
  if (session && Array.isArray(session)) return session.map(normalizeSkinScan)

  const local = readStorage<SkinScan[] | null>(localStorage, key, null)
  if (local && Array.isArray(local)) return local.map(normalizeSkinScan)

  // If this is specifically the pre-seeded demo account, initialize sample data
  if (isDemoUser(uid)) {
    const normalizedSamples = sampleScans.map(normalizeSkinScan)
    writeScanHistory(normalizedSamples, uid)
    return normalizedSamples
  }

  // Any other registered / new user starts with 0 scans (completely clean)
  return []
}

export function writeScanHistory(scans: SkinScan[], userId?: string | null) {
  const uid = userId || getActiveUserId()
  if (!uid) return
  const key = getUserKey(STORAGE_KEYS.scans, uid)
  writeStorage(sessionStorage, key, scans)
  writeStorage(localStorage, key, scans)
}

export function readAnalysisResultById(id: string, userId?: string | null): AnalysisResult | null {
  const uid = userId || getActiveUserId()
  const key = getUserKey(STORAGE_KEYS.results, uid)
  const session = readStorage(sessionStorage, key, {}) as Record<string, AnalysisResult>
  if (session[id]) return session[id]
  const local = readStorage(localStorage, key, {}) as Record<string, AnalysisResult>
  if (local[id]) return local[id]

  // Fallback to global only for demo user
  if (isDemoUser(uid)) {
    const globalLocal = readStorage(localStorage, STORAGE_KEYS.results, {}) as Record<string, AnalysisResult>
    return globalLocal[id] ?? null
  }
  return null
}

export function writeAnalysisResult(id: string, result: AnalysisResult, userId?: string | null) {
  const uid = userId || getActiveUserId()
  const key = getUserKey(STORAGE_KEYS.results, uid)
  const session = readStorage(sessionStorage, key, {}) as Record<string, AnalysisResult>
  session[id] = result
  writeStorage(sessionStorage, key, session)
  const local = readStorage(localStorage, key, {}) as Record<string, AnalysisResult>
  local[id] = result
  writeStorage(localStorage, key, local)
}

export function clearAnalysisResults(userId?: string | null) {
  const uid = userId || getActiveUserId()
  const key = getUserKey(STORAGE_KEYS.results, uid)
  sessionStorage.removeItem(key)
  localStorage.removeItem(key)
}

export type AppNotification = {
  id: number
  title: string
  detail: string
  level: 'info' | 'warning' | 'success' | 'urgent'
  time: string
  read: boolean
}

export function getDefaultNotifications(isNewUser = true): AppNotification[] {
  if (isNewUser) {
    return [
      {
        id: 101,
        title: '🎉 Welcome to DermaPredict',
        detail: 'Your secure patient profile is ready. Start by recording your baseline scan to enable automated longitudinal tracking.',
        level: 'success',
        time: 'Just now',
        read: false
      },
      {
        id: 102,
        title: '📸 AI Photography Tip',
        detail: 'For optimal ABCDE feature classification, take photos under natural daylight at a 90° perpendicular angle.',
        level: 'info',
        time: 'Just now',
        read: false
      },
      {
        id: 103,
        title: '🛡️ Local & Isolated Storage Active',
        detail: 'Your imaging records and clinical progression data are safely stored in your isolated profile.',
        level: 'info',
        time: 'Just now',
        read: true
      }
    ]
  }

  return [
    {
      id: 1,
      title: '🔴 Urgent: Lesion Growth Detected',
      detail: 'Your latest scan shows an increase in affected area compared to baseline. Specialist consultation recommended.',
      level: 'urgent',
      time: 'Just now',
      read: false
    },
    {
      id: 2,
      title: 'Follow-Up Scan Due',
      detail: 'It has been 28 days since your last scan. Complete a new scan to update your progression trajectory.',
      level: 'warning',
      time: '2 hours ago',
      read: false
    },
    {
      id: 3,
      title: 'AI Clinical Model v2.4 Active',
      detail: 'Deep learning classification enabled for Vitiligo, Psoriasis, Lupus, and Dermatomyositis.',
      level: 'info',
      time: '1 day ago',
      read: true
    }
  ]
}

export function readNotifications(userId?: string | null): AppNotification[] {
  const uid = userId || getActiveUserId()
  if (!uid) return getDefaultNotifications(true)
  const key = getUserKey(STORAGE_KEYS.notifications, uid)
  const stored = readStorage<AppNotification[] | null>(localStorage, key, null)
  if (stored && Array.isArray(stored)) return stored

  const isDemo = isDemoUser(uid)
  const initial = getDefaultNotifications(!isDemo)
  writeNotifications(initial, uid)
  return initial
}

export function writeNotifications(notifications: AppNotification[], userId?: string | null) {
  const uid = userId || getActiveUserId()
  if (!uid) return
  const key = getUserKey(STORAGE_KEYS.notifications, uid)
  writeStorage(localStorage, key, notifications)
}
