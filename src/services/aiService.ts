import { AnalysisResult } from '../types'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { readToken } from '../utils/appStorage'
import { analyzeImageCanvas } from '../utils/realSkinAnalysis'

export async function analyzeSkinImage(image: File | string, meta?: { bodyLocation?: string; notes?: string }): Promise<AnalysisResult> {
  const apiBase = resolveApiBaseUrl()

  // On GitHub Pages / Netlify / Vercel — no server, use client-side Canvas CV engine
  if (isStaticDeployment() || !apiBase) {
    return await analyzeImageCanvas(image, meta)
  }

  const url = `${apiBase}/api/analyze`
  const token = readToken()

  // Try Server Sharp Image Computer Vision first
  try {
    if (typeof image !== 'string' && image instanceof File) {
      const formData = new FormData()
      formData.append('image', image)
      if (meta?.bodyLocation) formData.append('bodyLocation', meta.bodyLocation)
      if (meta?.notes) formData.append('notes', meta.notes)

      const response = await fetch(url, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData
      })

      if (response.ok) {
        return (await response.json()) as AnalysisResult
      }
    }
  } catch (err) {
    console.warn('Server Sharp API offline, switching to Client Canvas CV analyzer:', err)
  }

  // Fallback: Real Client-Side Canvas Image Pixel Analysis
  return await analyzeImageCanvas(image, meta)
}