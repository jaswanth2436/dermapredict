import { SkinScan } from '../types'

export const sampleScans: SkinScan[] = [
  {
    id: 's1',
    date: '2026-06-18',
    bodyLocation: 'Arm',
    imageUrl: 'assets/sample4.jpg',
    disease: 'Vitiligo',
    confidence: 0.92,
    affectedArea: 8.4,
    previousAffectedArea: 6.9,
    progressionRisk: 'Moderate',
    riskScore: 0.64,
    notes: 'Progression remains localized but measurable. Follow up in 30 days.',
    urgencyLevel: 'Moderate',
    severityIndex: 5,
    abcde: {
      asymmetry: 45,
      border: 72,
      color: 68,
      diameter: 8.4,
      evolution: 60,
      summary: 'Lesion boundary and color variegation present within expected clinical spectrum.'
    },
    differentialDiagnoses: [
      { disease: 'Vitiligo', probability: 0.92, description: 'Primary matched condition — localized depigmentation' },
      { disease: 'Seborrheic Dermatitis', probability: 0.05, description: 'Inflammatory scaling dermatitis' },
      { disease: 'Lichen Planus', probability: 0.03, description: 'Pruritic polygonal papules' }
    ],
    recommendations: [
      'Maintain daily emollient moisturizer regimen on affected region.',
      'Log symptom severity (itching/burning) in your follow-up diary.',
      'Capture baseline photographic review in 14 days for trend verification.',
      'Consult your healthcare provider if sudden lesion expansion occurs.'
    ]
  },
  {
    id: 's2',
    date: '2026-05-20',
    bodyLocation: 'Arm',
    imageUrl: 'assets/sample3.jpg',
    disease: 'Vitiligo',
    confidence: 0.90,
    affectedArea: 6.9,
    previousAffectedArea: 5.1,
    progressionRisk: 'Moderate',
    riskScore: 0.54,
    notes: 'Newly enlarged patch; compare against baseline'
  },
  {
    id: 's3',
    date: '2026-04-12',
    bodyLocation: 'Arm',
    imageUrl: 'assets/sample2.jpg',
    disease: 'Vitiligo',
    confidence: 0.89,
    affectedArea: 5.1,
    previousAffectedArea: 4.2,
    progressionRisk: 'Low',
    riskScore: 0.38,
    notes: 'Mild expansion along the extensor surface'
  },
  {
    id: 's4',
    date: '2026-03-05',
    bodyLocation: 'Arm',
    imageUrl: 'assets/sample1.jpg',
    disease: 'Vitiligo',
    confidence: 0.88,
    affectedArea: 4.2,
    previousAffectedArea: 3.7,
    progressionRisk: 'Low',
    riskScore: 0.31,
    notes: 'Initial baseline scan'
  }
]
