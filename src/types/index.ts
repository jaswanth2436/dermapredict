export interface User {
  id: string
  name: string
  email: string
  dob?: string
  gender?: string
  created_at?: string
  createdAt?: string
}

export interface Patient {
  id: string
  name: string
  dob?: string
  monitoringStart?: string
}

export interface ABCDECriteria {
  asymmetry: number       // 0 - 100%
  border: number          // 0 - 100% (regularity)
  color: number           // 0 - 100% (variegation)
  diameter: number        // mm
  evolution: number      // 0 - 100%
  summary?: string
}

export interface DifferentialDiagnosis {
  disease: string
  probability: number
  description: string
}

export interface FeatureMetrics {
  erythemaIndex: number
  pigmentHeterogeneity: number
  boundarySharpness: number
  surfaceTexture: string
}

export interface AnalysisResult {
  disease: string
  confidence: number
  affectedArea: number
  previousAffectedArea?: number
  change?: number
  progressionRisk: 'Low' | 'Moderate' | 'High' | 'Urgent' | string
  riskScore: number
  bodyLocation?: string
  urgencyLevel?: 'Low' | 'Moderate' | 'High' | 'Urgent'
  severityIndex?: number  // 1 to 10
  abcde?: ABCDECriteria
  differentialDiagnoses?: DifferentialDiagnosis[]
  features?: FeatureMetrics
  recommendations?: string[]
}

export interface SkinScan {
  id: string
  date: string
  bodyLocation: string
  imageUrl: string
  disease?: string
  confidence?: number
  affectedArea?: number
  previousAffectedArea?: number
  progressionRisk?: 'Low' | 'Moderate' | 'High' | 'Urgent' | string
  riskScore?: number
  notes?: string
  analysisId?: string
  urgencyLevel?: 'Low' | 'Moderate' | 'High' | 'Urgent'
  severityIndex?: number
  abcde?: ABCDECriteria
  differentialDiagnoses?: DifferentialDiagnosis[]
  features?: FeatureMetrics
  recommendations?: string[]
}

export interface ProgressRecord {
  date: string
  affectedArea: number
  riskScore?: number
}

export interface Report {
  id: string
  patientId: string
  scanId: string
  generatedAt: string
  summary: string
}
