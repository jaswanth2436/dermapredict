import { AnalysisResult } from '../types'
import { resolveApiBaseUrl } from '../config/api'
import { readToken } from '../utils/appStorage'
import { analyzeImageCanvas } from '../utils/realSkinAnalysis'

export async function analyzeSkinImage(image: File | string, meta?: { bodyLocation?: string; notes?: string }): Promise<AnalysisResult> {
  const url = `${resolveApiBaseUrl()}/api/analyze`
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

  // Execute REAL Client-Side Canvas Image Pixel Analysis
  return await analyzeImageCanvas(image, meta)
}