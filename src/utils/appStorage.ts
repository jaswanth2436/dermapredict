import { AnalysisResult, SkinScan } from '../types'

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
  const history = readStorage<SkinScan[] | null>(sessionStorage, STORAGE_KEYS.scans, null)
  if (history && Array.isArray(history) && history.length > 0) return history
  return []
}

export function writeScanHistory(scans: SkinScan[]) {
  writeStorage(sessionStorage, STORAGE_KEYS.scans, scans)
}

export function readAnalysisResultById(id: string): AnalysisResult | null {
  const results = readStorage(sessionStorage, STORAGE_KEYS.results, {}) as Record<string, AnalysisResult>
  return results[id] ?? null
}

export function writeAnalysisResult(id: string, result: AnalysisResult) {
  const results = readStorage(sessionStorage, STORAGE_KEYS.results, {}) as Record<string, AnalysisResult>
  results[id] = result
  writeStorage(sessionStorage, STORAGE_KEYS.results, results)
}

export function clearAnalysisResults() {
  sessionStorage.removeItem(STORAGE_KEYS.results)
}
