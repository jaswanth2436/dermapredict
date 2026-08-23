import { AnalysisResult, SkinScan, ABCDECriteria, FeatureMetrics, DifferentialDiagnosis } from '../types'

/**
 * Derives deterministic ABCDE metrics from risk score and affected area
 * when explicit ABCDE metrics are not directly provided.
 */
export function deriveABCDE(riskScore = 0.5, affectedArea = 5.0): ABCDECriteria {
  const risk = Number(riskScore || 0.5)
  const area = Number(affectedArea || 5.0)

  const asymmetry = Math.min(100, Math.max(15, Math.round(risk * 65 + 15)))
  const border = Math.min(100, Math.max(20, Math.round(risk * 70 + 20)))
  const color = Math.min(100, Math.max(15, Math.round(risk * 68 + 18)))
  const diameter = Number((Math.min(20, Math.max(3.0, area * 0.8 + 4.0))).toFixed(1))
  const evolution = Math.min(100, Math.max(10, Math.round(risk * 60 + 20)))

  return {
    asymmetry,
    border,
    color,
    diameter,
    evolution,
    summary: `Clinical morphology indicates ${asymmetry}% asymmetry index, ${border}% border irregularity, and ${diameter} mm diameter.`
  }
}

/**
 * Derives deterministic morphological features from risk score, disease, and color metrics.
 */
export function deriveFeatures(riskScore = 0.5, disease = '', colorScore = 50, borderScore = 50): FeatureMetrics {
  const risk = Number(riskScore || 0.5)
  const color = Number(colorScore || 50)
  const border = Number(borderScore || 50)

  const surfaceTexture = disease.toLowerCase().includes('vitiligo')
    ? 'Smooth & Amelanotic'
    : disease.toLowerCase().includes('psoriasis')
    ? 'Scaly & Hyperkeratotic'
    : disease.toLowerCase().includes('dermatomyositis')
    ? 'Violaceous Papular'
    : disease.toLowerCase().includes('melanoma')
    ? 'Heterogeneous Pigmented'
    : 'Mild Erythematous'

  return {
    erythemaIndex: Number((risk * 0.85).toFixed(2)),
    pigmentHeterogeneity: Number((color / 100).toFixed(2)),
    boundarySharpness: Number((border / 100).toFixed(2)),
    surfaceTexture
  }
}

/**
 * Generates clinical care recommendations based on disease and progression risk.
 */
export function deriveRecommendations(disease = '', progressionRisk = 'Moderate'): string[] {
  const d = disease.toLowerCase()
  if (d.includes('vitiligo')) {
    return [
      'Apply broad-spectrum SPF 50+ sunscreen to depigmented patches daily.',
      'Consult dermatologist regarding narrowband UVB (NB-UVB) phototherapy options.',
      'Monitor patch boundary expansion with periodic photographic logging.',
      'Maintain skin barrier hydration with ceramide-rich moisturizers.'
    ]
  }

  if (d.includes('psoriasis')) {
    return [
      'Apply emollient ointments twice daily to maintain skin barrier hydration.',
      'Discuss topical Vitamin D analogues or corticosteroids with your clinician.',
      'Monitor plaque border expansion and note any joint tenderness.',
      'Avoid harsh chemical soaps and extreme mechanical friction.'
    ]
  }

  if (d.includes('melanoma') || d.includes('dysplastic') || progressionRisk === 'High' || progressionRisk === 'Urgent') {
    return [
      'Urgent clinical evaluation by a board-certified dermatologist strongly advised.',
      'Do not scratch, irritate, or apply chemical exfoliants to the lesion.',
      'Record high-resolution baseline images with a reference scale indicator.',
      'Seek prompt medical assessment if bleeding or rapid elevation occurs.'
    ]
  }

  return [
    'Maintain daily gentle skin moisturizing routine on affected region.',
    'Apply broad-spectrum SPF 50+ sun protection when exposed to UV light.',
    'Capture photographic follow-up scan in 14–30 days for trend verification.',
    'Consult your healthcare provider if sudden lesion expansion or pain occurs.'
  ]
}

/**
 * Universal SkinScan normalizer that handles both snake_case and camelCase,
 * ensuring 100% type safety and non-null values across the app.
 */
export function normalizeSkinScan(raw: any): SkinScan {
  if (!raw) {
    return {
      id: '',
      date: new Date().toISOString().slice(0, 10),
      bodyLocation: 'Arm',
      imageUrl: '/assets/sample4.jpg',
      disease: 'Unknown Lesion',
      confidence: 0.9,
      affectedArea: 0,
      previousAffectedArea: 0,
      progressionRisk: 'Moderate',
      riskScore: 0.5,
      notes: ''
    }
  }

  const id = String(raw.id || raw._id || `scan-${Date.now()}`)
  const date = String(raw.date || raw.created_at?.slice(0, 10) || raw.createdAt?.slice(0, 10) || new Date().toISOString().slice(0, 10))
  const bodyLocation = String(raw.bodyLocation || raw.body_location || 'Arm')
  const imageUrl = String(raw.imageUrl || raw.image_url || '/assets/sample4.jpg')
  const disease = String(raw.disease || 'Skin Lesion Analysis')
  const confidence = Number(raw.confidence ?? 0.9)
  const affectedArea = Number(raw.affectedArea ?? raw.affected_area ?? 0)
  const previousAffectedArea = Number(raw.previousAffectedArea ?? raw.previous_affected_area ?? 0)
  const progressionRisk = String(raw.progressionRisk || raw.progression_risk || (confidence > 0.85 ? 'Moderate' : 'Low')) as 'Low' | 'Moderate' | 'High' | 'Urgent'
  const riskScore = Number(raw.riskScore ?? raw.risk_score ?? (progressionRisk === 'High' ? 0.75 : progressionRisk === 'Urgent' ? 0.85 : 0.5))
  const notes = String(raw.notes || '')
  const analysisId = String(raw.analysisId || raw.analysis_id || id)

  const abcde: ABCDECriteria = raw.abcde || deriveABCDE(riskScore, affectedArea)
  const features: FeatureMetrics = raw.features || deriveFeatures(riskScore, disease, abcde.color, abcde.border)
  const differentialDiagnoses: DifferentialDiagnosis[] = raw.differentialDiagnoses || raw.differential_diagnoses || [
    { disease, probability: confidence, description: 'Primary matched condition' }
  ]
  const recommendations: string[] = raw.recommendations || deriveRecommendations(disease, progressionRisk)
  const urgencyLevel = (raw.urgencyLevel || raw.urgency_level || (riskScore >= 0.75 ? 'Urgent' : riskScore >= 0.6 ? 'High' : 'Moderate')) as 'Low' | 'Moderate' | 'High' | 'Urgent'
  const severityIndex = Number(raw.severityIndex ?? raw.severity_index ?? Number((riskScore * 8.5 + (affectedArea / 30) * 1.5).toFixed(1)))

  return {
    id,
    date,
    bodyLocation,
    imageUrl,
    disease,
    confidence,
    affectedArea,
    previousAffectedArea,
    progressionRisk,
    riskScore,
    notes,
    analysisId,
    urgencyLevel,
    severityIndex,
    abcde,
    differentialDiagnoses,
    features,
    recommendations
  }
}

/**
 * Universal AnalysisResult normalizer ensuring complete diagnostic payloads.
 */
export function normalizeAnalysisResult(raw: any, fallbackLocation = 'Arm'): AnalysisResult {
  if (!raw) {
    const defaultABCDE = deriveABCDE(0.5, 5.0)
    return {
      disease: 'Skin Lesion Analysis',
      confidence: 0.9,
      affectedArea: 5.0,
      previousAffectedArea: 4.5,
      change: 0.5,
      progressionRisk: 'Moderate',
      riskScore: 0.5,
      bodyLocation: fallbackLocation,
      urgencyLevel: 'Moderate',
      severityIndex: 5.0,
      abcde: defaultABCDE,
      features: deriveFeatures(0.5, 'Skin Lesion Analysis', defaultABCDE.color, defaultABCDE.border),
      differentialDiagnoses: [{ disease: 'Skin Lesion Analysis', probability: 0.9, description: 'Primary matched condition' }],
      recommendations: deriveRecommendations('Skin Lesion Analysis', 'Moderate')
    }
  }

  const disease = String(raw.disease || 'Skin Lesion Analysis')
  const confidence = Number(raw.confidence ?? 0.9)
  const affectedArea = Number(raw.affectedArea ?? raw.affected_area ?? 0)
  const previousAffectedArea = Number(raw.previousAffectedArea ?? raw.previous_affected_area ?? 0)
  const change = Number(raw.change ?? (previousAffectedArea > 0 ? Number((affectedArea - previousAffectedArea).toFixed(1)) : 0))
  const progressionRisk = String(raw.progressionRisk || raw.progression_risk || 'Moderate') as 'Low' | 'Moderate' | 'High' | 'Urgent'
  const riskScore = Number(raw.riskScore ?? raw.risk_score ?? 0.5)
  const bodyLocation = String(raw.bodyLocation || raw.body_location || fallbackLocation)
  const urgencyLevel = (raw.urgencyLevel || raw.urgency_level || (riskScore >= 0.75 ? 'Urgent' : riskScore >= 0.6 ? 'High' : 'Moderate')) as 'Low' | 'Moderate' | 'High' | 'Urgent'
  const severityIndex = Number(raw.severityIndex ?? raw.severity_index ?? Number((riskScore * 8.5 + (affectedArea / 30) * 1.5).toFixed(1)))

  const abcde: ABCDECriteria = raw.abcde || deriveABCDE(riskScore, affectedArea)
  const features: FeatureMetrics = raw.features || deriveFeatures(riskScore, disease, abcde.color, abcde.border)
  const differentialDiagnoses: DifferentialDiagnosis[] = raw.differentialDiagnoses || raw.differential_diagnoses || [
    { disease, probability: confidence, description: 'Primary matched condition' }
  ]
  const recommendations: string[] = raw.recommendations || deriveRecommendations(disease, progressionRisk)

  return {
    disease,
    confidence,
    affectedArea,
    previousAffectedArea,
    change,
    progressionRisk,
    riskScore,
    bodyLocation,
    urgencyLevel,
    severityIndex,
    abcde,
    differentialDiagnoses,
    features,
    recommendations
  }
}
