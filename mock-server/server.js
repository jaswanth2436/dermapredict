const express = require('express')
const cors = require('cors')
const multer = require('multer')
const upload = multer()

function normalize(text) {
  return String(text || '').toLowerCase()
}

function buildMockAnalysis(meta) {
  const location = normalize(meta && meta.bodyLocation)
  const notes = normalize(meta && meta.notes)
  const combined = `${location} ${notes}`

  if (combined.includes('scalp') || combined.includes('elbow') || combined.includes('knee') || combined.includes('plaque') || combined.includes('scale')) {
    return {
      disease: 'Psoriasis',
      confidence: 0.89,
      affectedArea: 10.8,
      previousAffectedArea: 9.1,
      change: 1.7,
      progressionRisk: 'Moderate',
      riskScore: 0.67,
      bodyLocation: meta && meta.bodyLocation ? meta.bodyLocation : 'Scalp'
    }
  }

  if (combined.includes('face') || combined.includes('cheek') || combined.includes('butterfly') || combined.includes('sun') || combined.includes('rash')) {
    return {
      disease: 'Cutaneous Lupus Erythematosus',
      confidence: 0.86,
      affectedArea: 6.2,
      previousAffectedArea: 5.4,
      change: 0.8,
      progressionRisk: 'Moderate',
      riskScore: 0.59,
      bodyLocation: meta && meta.bodyLocation ? meta.bodyLocation : 'Face'
    }
  }

  if (combined.includes('knuckle') || combined.includes('eyelid') || combined.includes('shoulder') || combined.includes('muscle weakness')) {
    return {
      disease: 'Dermatomyositis',
      confidence: 0.84,
      affectedArea: 7.1,
      previousAffectedArea: 6.3,
      change: 0.8,
      progressionRisk: 'High',
      riskScore: 0.72,
      bodyLocation: meta && meta.bodyLocation ? meta.bodyLocation : 'Knuckles'
    }
  }

  return {
    disease: 'Vitiligo',
    confidence: 0.91,
    affectedArea: 8.4,
    previousAffectedArea: 6.9,
    change: 1.5,
    progressionRisk: 'Moderate',
    riskScore: 0.64,
    bodyLocation: meta && meta.bodyLocation ? meta.bodyLocation : 'Left forearm'
  }
}

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => res.send('DermaPredict mock server'))

app.post('/api/analyze', upload.single('image'), (req, res) => {
  // simulate processing delay
  setTimeout(() => {
    res.json(buildMockAnalysis({ bodyLocation: req.body.bodyLocation, notes: req.body.notes }))
  }, 1000)
})

const port = process.env.PORT || 8000
app.listen(port, () => console.log(`DermaPredict mock server listening on http://localhost:${port}`))
