import { SkinScan } from '../types'

export const sampleScans: SkinScan[] = [
  {
    id: 's1',
    date: '2026-01-12',
    bodyLocation: 'Left forearm',
    imageUrl: '/assets/sample1.jpg',
    disease: 'Vitiligo',
    confidence: 0.88,
    affectedArea: 4.2,
    previousAffectedArea: 3.7,
    progressionRisk: 'Low',
    riskScore: 0.31,
    notes: 'Stable depigmented patch, routine follow-up'
  },
  {
    id: 's2',
    date: '2026-02-18',
    bodyLocation: 'Left forearm',
    imageUrl: '/assets/sample2.jpg',
    disease: 'Vitiligo',
    confidence: 0.9,
    affectedArea: 5.1,
    previousAffectedArea: 4.2,
    progressionRisk: 'Low',
    riskScore: 0.38,
    notes: 'Mild expansion along the extensor surface'
  },
  {
    id: 's3',
    date: '2026-03-20',
    bodyLocation: 'Left forearm',
    imageUrl: '/assets/sample3.jpg',
    disease: 'Vitiligo',
    confidence: 0.91,
    affectedArea: 6.9,
    previousAffectedArea: 5.1,
    progressionRisk: 'Moderate',
    riskScore: 0.54,
    notes: 'Newly enlarged patch; compare against February scan'
  },
  {
    id: 's4',
    date: '2026-04-15',
    bodyLocation: 'Left forearm',
    imageUrl: '/assets/sample4.jpg',
    disease: 'Vitiligo',
    confidence: 0.92,
    affectedArea: 8.4,
    previousAffectedArea: 6.9,
    progressionRisk: 'Moderate',
    riskScore: 0.64,
    notes: 'Progression remains localized but measurable'
  },
  {
    id: 's5',
    date: '2026-05-22',
    bodyLocation: 'Scalp',
    imageUrl: '/assets/sample1.jpg',
    disease: 'Psoriasis',
    confidence: 0.87,
    affectedArea: 10.8,
    previousAffectedArea: 8.4,
    progressionRisk: 'Moderate',
    riskScore: 0.69,
    notes: 'Plaque-like lesions noted on scalp margin'
  },
  {
    id: 's6',
    date: '2026-06-18',
    bodyLocation: 'Face',
    imageUrl: '/assets/sample2.jpg',
    disease: 'Cutaneous Lupus Erythematosus',
    confidence: 0.84,
    affectedArea: 6.2,
    previousAffectedArea: 5.5,
    progressionRisk: 'Moderate',
    riskScore: 0.58,
    notes: 'Photosensitive malar-pattern erythema for follow-up'
  }
]
