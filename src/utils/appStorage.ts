import { AnalysisResult, SkinScan } from '../types'
import { sampleScans } from '../data/sampleData'

export const STORAGE_KEYS = {
  user: 'derma_user',
  token: 'derma_token',
  scanDraft: 'derma_scan_draft',
  scans: 'derma_scan_history',
  results: 'derma_analysis_results'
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
}

export function readScanDraft() {
  return readStorage(sessionStorage, STORAGE_KEYS.scanDraft, null)
}

export function writeScanDraft(scanDraft: unknown) {
  writeStorage(sessionStorage, STORAGE_KEYS.scanDraft, scanDraft)
}

export function clearScanDraft() {
  sessionStorage.removeItem(STORAGE_KEYS.scanDraft)
}

export function readScanHistory(): SkinScan[] {
  // Check sessionStorage first, then localStorage (survives GitHub Pages refresh)
  const session = readStorage<SkinScan[] | null>(sessionStorage, STORAGE_KEYS.scans, null)
  if (session && Array.isArray(session) && session.length > 0) return session
  const local = readStorage<SkinScan[] | null>(localStorage, STORAGE_KEYS.scans, null)
  if (local && Array.isArray(local) && local.length > 0) return local
  return sampleScans
}

export function writeScanHistory(scans: SkinScan[]) {
  writeStorage(sessionStorage, STORAGE_KEYS.scans, scans)
  writeStorage(localStorage, STORAGE_KEYS.scans, scans)
}

export function readAnalysisResultById(id: string): AnalysisResult | null {
  const session = readStorage(sessionStorage, STORAGE_KEYS.results, {}) as Record<string, AnalysisResult>
  if (session[id]) return session[id]
  const local = readStorage(localStorage, STORAGE_KEYS.results, {}) as Record<string, AnalysisResult>
  return local[id] ?? null
}

export function writeAnalysisResult(id: string, result: AnalysisResult) {
  const session = readStorage(sessionStorage, STORAGE_KEYS.results, {}) as Record<string, AnalysisResult>
  session[id] = result
  writeStorage(sessionStorage, STORAGE_KEYS.results, session)
  const local = readStorage(localStorage, STORAGE_KEYS.results, {}) as Record<string, AnalysisResult>
  local[id] = result
  writeStorage(localStorage, STORAGE_KEYS.results, local)
}

export function clearAnalysisResults() {
  sessionStorage.removeItem(STORAGE_KEYS.results)
  localStorage.removeItem(STORAGE_KEYS.results)
}
