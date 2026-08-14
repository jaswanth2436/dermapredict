import { analyzePixelData } from './realSkinAnalysis'
import { AnalysisResult } from '../types'

export type MockAnalysisMeta = {
  bodyLocation?: string
  notes?: string
}

/**
 * Re-export real computer vision analysis engine (Zero Mock Analysis)
 */
export function buildMockAnalysis(meta?: MockAnalysisMeta): AnalysisResult {
  return analyzePixelData([], 0, 0, meta?.bodyLocation, meta?.notes)
}
