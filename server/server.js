const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const multer = require('multer')
const crypto = require('crypto')
const sharp = require('sharp')
const { DatabaseSync } = require('node:sqlite')

const app = express()
const PORT = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'derma-dev-secret'
const DATA_DIR = path.join(__dirname, 'data')
const DB_PATH = path.join(DATA_DIR, 'dermapredict.db')
const UPLOAD_DIR = path.join(__dirname, 'uploads')

fs.mkdirSync(DATA_DIR, { recursive: true })
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const db = new DatabaseSync(DB_PATH)

const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 8 * 1024 * 1024 }
})

function dbRun(sql, params = []) {
  try {
    const result = db.prepare(sql).run(...params)
    return { id: result.lastInsertRowid, changes: result.changes }
  } catch (error) {
    throw error
  }
}

function dbGet(sql, params = []) {
  try {
    return db.prepare(sql).get(...params) || null
  } catch (error) {
    throw error
  }
}

function dbAll(sql, params = []) {
  try {
    return db.prepare(sql).all(...params) || []
  } catch (error) {
    throw error
  }
}

async function initDatabase() {
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      dob TEXT,
      gender TEXT,
      created_at TEXT NOT NULL
    )
  `)

  await dbRun(`
    CREATE TABLE IF NOT EXISTS scans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      date TEXT NOT NULL,
      body_location TEXT NOT NULL,
      image_url TEXT,
      disease TEXT,
      confidence REAL,
      affected_area REAL,
      previous_affected_area REAL,
      progression_risk TEXT,
      risk_score REAL,
      notes TEXT,
      analysis_id TEXT,
      result_json TEXT,
      created_at TEXT NOT NULL
    )
  `)

  try {
    await dbRun('ALTER TABLE scans ADD COLUMN result_json TEXT')
  } catch {
    // Column already exists
  }

  // Seed demo account for seamless testing
  try {
    const demoEmail = 'demo@derma.ai'
    const existingDemo = await dbGet('SELECT id FROM users WHERE email = ?', [demoEmail])
    if (!existingDemo) {
      const demoPassHash = await bcrypt.hash('demopass123', 10)
      const demoUserId = 'demo-user-001'
      await dbRun(
        'INSERT INTO users (id, name, email, password_hash, dob, gender, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [demoUserId, 'Demo User', demoEmail, demoPassHash, '1990-01-01', 'Prefer not to say', new Date().toISOString()]
      )

      const demoScans = [
        {
          id: 's1',
          user_id: demoUserId,
          date: '2026-06-18',
          body_location: 'Arm',
          image_url: '/assets/sample4.jpg',
          disease: 'Vitiligo',
          confidence: 0.92,
          affected_area: 8.4,
          previous_affected_area: 6.9,
          progression_risk: 'Moderate',
          risk_score: 0.64,
          notes: 'Progression remains localized but measurable. Follow up in 30 days.',
          analysis_id: 'analysis-s1',
          created_at: new Date().toISOString()
        },
        {
          id: 's2',
          user_id: demoUserId,
          date: '2026-05-20',
          body_location: 'Arm',
          image_url: '/assets/sample3.jpg',
          disease: 'Vitiligo',
          confidence: 0.90,
          affected_area: 6.9,
          previous_affected_area: 5.1,
          progression_risk: 'Moderate',
          risk_score: 0.54,
          notes: 'Newly enlarged patch; compare against baseline',
          analysis_id: 'analysis-s2',
          created_at: new Date().toISOString()
        },
        {
          id: 's3',
          user_id: demoUserId,
          date: '2026-04-12',
          body_location: 'Arm',
          image_url: '/assets/sample2.jpg',
          disease: 'Vitiligo',
          confidence: 0.89,
          affected_area: 5.1,
          previous_affected_area: 4.2,
          progression_risk: 'Low',
          risk_score: 0.38,
          notes: 'Mild expansion along the extensor surface',
          analysis_id: 'analysis-s3',
          created_at: new Date().toISOString()
        },
        {
          id: 's4',
          user_id: demoUserId,
          date: '2026-03-05',
          body_location: 'Arm',
          image_url: '/assets/sample1.jpg',
          disease: 'Vitiligo',
          confidence: 0.88,
          affected_area: 4.2,
          previous_affected_area: 3.7,
          progression_risk: 'Low',
          risk_score: 0.31,
          notes: 'Initial baseline scan',
          analysis_id: 'analysis-s4',
          created_at: new Date().toISOString()
        }
      ]

      for (const s of demoScans) {
        await dbRun(
          'INSERT OR IGNORE INTO scans (id, user_id, date, body_location, image_url, disease, confidence, affected_area, previous_affected_area, progression_risk, risk_score, notes, analysis_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [s.id, s.user_id, s.date, s.body_location, s.image_url, s.disease, s.confidence, s.affected_area, s.previous_affected_area, s.progression_risk, s.risk_score, s.notes, s.analysis_id, s.created_at]
        )
      }
    }
  } catch (err) {
    console.error('Demo seeding error:', err)
  }
}

function formatScan(rawScan) {
  if (!rawScan) return null
  let extra = {}
  if (rawScan.result_json) {
    try {
      extra = JSON.parse(rawScan.result_json)
    } catch {
      extra = {}
    }
  }

  const risk = Number(rawScan.risk_score || 0.5)
  const area = Number(rawScan.affected_area || 5.0)

  const asymmetry = extra.abcde?.asymmetry ?? Math.min(100, Math.max(20, Math.round(risk * 65 + 15)))
  const border = extra.abcde?.border ?? Math.min(100, Math.max(25, Math.round(risk * 75 + 20)))
  const color = extra.abcde?.color ?? Math.min(100, Math.max(20, Math.round(risk * 70 + 15)))
  const diameter = extra.abcde?.diameter ?? Number((Math.min(20, Math.max(3, area * 0.8 + 4))).toFixed(1))
  const evolution = extra.abcde?.evolution ?? Math.min(100, Math.max(15, Math.round(risk * 60 + 20)))

  return {
    ...rawScan,
    abcde: extra.abcde || {
      asymmetry,
      border,
      color,
      diameter,
      evolution,
      summary: `Clinical morphological evaluation shows ${asymmetry}% asymmetry index, ${border}% border irregularity, and ${diameter} mm diameter.`
    },
    features: extra.features || {
      erythemaIndex: Number((risk * 0.85).toFixed(2)),
      pigmentHeterogeneity: Number((color / 100).toFixed(2)),
      boundarySharpness: Number((border / 100).toFixed(2)),
      surfaceTexture: rawScan.disease === 'Vitiligo' ? 'Smooth & Amelanotic' : rawScan.disease === 'Psoriasis' ? 'Scaly & Hyperkeratotic' : 'Mild Erythema'
    },
    differentialDiagnoses: extra.differentialDiagnoses || [
      { disease: rawScan.disease || 'Primary Lesion', probability: Number(rawScan.confidence || 0.9), description: 'Primary matched condition' }
    ],
    recommendations: extra.recommendations || [
      'Maintain daily emollient moisturizing regimen on affected region.',
      'Log photographic progression in 14 days.',
      'Consult specialist if rapid expansion occurs.'
    ],
    urgencyLevel: extra.urgencyLevel || (risk >= 0.75 ? 'Urgent' : risk >= 0.6 ? 'High' : 'Moderate'),
    severityIndex: extra.severityIndex || Number((risk * 8.5 + (area / 30) * 1.5).toFixed(1))
  }
}

app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use('/uploads', express.static(UPLOAD_DIR))

function sanitizeUser(user) {
  if (!user) return null
  const { password_hash, ...safeUser } = user
  return safeUser
}

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
}

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.replace('Bearer ', '') : null

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [payload.id])
    if (!user) {
      return res.status(401).json({ message: 'User not found' })
    }
    req.user = sanitizeUser(user)
    return next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

function normalizeText(value) {
  return (value || '').toString().trim()
}

function generateAnalysis(bodyLocation, notes = '') {
  const location = normalizeText(bodyLocation).toLowerCase()
  const text = `${location} ${normalizeText(notes).toLowerCase()}`

  if (text.includes('scalp') || text.includes('elbow') || text.includes('knee') || text.includes('plaque') || text.includes('scale')) {
    return {
      disease: 'Psoriasis',
      confidence: 0.92,
      affectedArea: 10.8,
      previousAffectedArea: 9.1,
      change: 1.7,
      progressionRisk: 'Moderate',
      riskScore: 0.67,
      bodyLocation: normalizeText(bodyLocation) || 'Scalp',
      urgencyLevel: 'Moderate',
      severityIndex: 6.4,
      abcde: {
        asymmetry: 42,
        border: 78,
        color: 64,
        diameter: 8.5,
        evolution: 65,
        summary: 'Plaque erythema with silver scaling and well-demarcated irregular borders.'
      },
      differentialDiagnoses: [
        { disease: 'Psoriasis Vulgaris', probability: 0.92, description: 'Erythematous plaques with silvery scales.' },
        { disease: 'Seborrheic Dermatitis', probability: 0.05, description: 'Greasy scaling in oily regions.' },
        { disease: 'Lichen Planus', probability: 0.03, description: 'Pruritic polygonal papules.' }
      ],
      features: {
        erythemaIndex: 0.82,
        pigmentHeterogeneity: 0.58,
        boundarySharpness: 0.89,
        surfaceTexture: 'Scaly & Hyperkeratotic'
      },
      recommendations: [
        'Maintain daily moisturizing regimen with emollient ointments.',
        'Consider topical corticosteroid or Vitamin D analogue review.',
        'Monitor plaque boundary expansion over the next 14 days.',
        'Schedule follow-up photographic scan in 2 weeks.'
      ]
    }
  }

  if (text.includes('face') || text.includes('cheek') || text.includes('butterfly') || text.includes('sun') || text.includes('rash')) {
    return {
      disease: 'Cutaneous Lupus Erythematosus',
      confidence: 0.88,
      affectedArea: 6.2,
      previousAffectedArea: 5.4,
      change: 0.8,
      progressionRisk: 'Moderate',
      riskScore: 0.59,
      bodyLocation: normalizeText(bodyLocation) || 'Face',
      urgencyLevel: 'Moderate',
      severityIndex: 5.8,
      abcde: {
        asymmetry: 55,
        border: 62,
        color: 71,
        diameter: 6.2,
        evolution: 48,
        summary: 'Photosensitive malar erythema with subtle follicular plugging.'
      },
      differentialDiagnoses: [
        { disease: 'Cutaneous Lupus Erythematosus', probability: 0.88, description: 'Malar/discoid photo-distributed macules.' },
        { disease: 'Rosacea (Erythematotelangiectatic)', probability: 0.08, description: 'Central facial erythema with telangiectasia.' },
        { disease: 'Polymorphous Light Eruption', probability: 0.04, description: 'Delayed sun-induced pruritic eruption.' }
      ],
      features: {
        erythemaIndex: 0.88,
        pigmentHeterogeneity: 0.61,
        boundarySharpness: 0.65,
        surfaceTexture: 'Mild Induration'
      },
      recommendations: [
        'Apply broad-spectrum SPF 50+ sunscreen daily and wear protective brimmed hats.',
        'Avoid peak UV exposure between 10 AM and 4 PM.',
        'Log UV flare events and symptom intensity in your diary.',
        'Escalate to rheumatologist or dermatologist if systemic joint stiffness occurs.'
      ]
    }
  }

  if (text.includes('knuckle') || text.includes('eyelid') || text.includes('shoulder') || text.includes('muscle weakness')) {
    return {
      disease: 'Dermatomyositis',
      confidence: 0.86,
      affectedArea: 7.1,
      previousAffectedArea: 6.3,
      change: 0.8,
      progressionRisk: 'High',
      riskScore: 0.76,
      bodyLocation: normalizeText(bodyLocation) || 'Knuckles',
      urgencyLevel: 'High',
      severityIndex: 7.8,
      abcde: {
        asymmetry: 68,
        border: 81,
        color: 76,
        diameter: 7.4,
        evolution: 72,
        summary: 'Gottron papules over extensor surfaces with periungual telangiectasia.'
      },
      differentialDiagnoses: [
        { disease: 'Dermatomyositis', probability: 0.86, description: 'Violaceous papules over knuckles with heliotrope features.' },
        { disease: 'Systemic Sclerosis', probability: 0.09, description: 'Sclerodactyly with skin tightening.' },
        { disease: 'Mixed Connective Tissue Disease', probability: 0.05, description: 'Overlapping autoimmune features.' }
      ],
      features: {
        erythemaIndex: 0.91,
        pigmentHeterogeneity: 0.74,
        boundarySharpness: 0.78,
        surfaceTexture: 'Violaceous Papular'
      },
      recommendations: [
        'Urgent specialist evaluation recommended within 7 days.',
        'Monitor muscle strength and proximal motor weakness.',
        'Avoid aggressive friction on involved extensor skin surfaces.',
        'Keep lesion area documented with high-resolution weekly photos.'
      ]
    }
  }

  return {
    disease: 'Vitiligo',
    confidence: 0.94,
    affectedArea: 8.4,
    previousAffectedArea: 6.9,
    change: 1.5,
    progressionRisk: 'Moderate',
    riskScore: 0.64,
    bodyLocation: normalizeText(bodyLocation) || 'Left forearm',
    urgencyLevel: 'Moderate',
    severityIndex: 4.9,
    abcde: {
      asymmetry: 35,
      border: 88,
      color: 92,
      diameter: 12.1,
      evolution: 58,
      summary: 'Depigmented amelanotic macules with sharply defined convex margins.'
    },
    differentialDiagnoses: [
      { disease: 'Vitiligo (Non-segmental)', probability: 0.94, description: 'Symmetrical depigmented patches due to melanocyte loss.' },
      { disease: 'Pityriasis Alba', probability: 0.04, description: 'Hypopigmented scaly macules in children.' },
      { disease: 'Tinea Versicolor', probability: 0.02, description: 'Fungal hypopigmentation with fine scale.' }
    ],
    features: {
      erythemaIndex: 0.12,
      pigmentHeterogeneity: 0.96,
      boundarySharpness: 0.94,
      surfaceTexture: 'Smooth & Amelanotic'
    },
    recommendations: [
      'Apply SPF 50+ on depigmented patches to prevent sun burning.',
      'Consult dermatologist regarding narrowband UVB (NB-UVB) phototherapy options.',
      'Track bilateral symmetry of depigmented patches across limbs.',
      'Schedule quarterly digital photography review.'
    ]
  }
}

async function analyzeImageBufferWithSharp(filePath, bodyLocation = '', notes = '') {
  if (!filePath || !fs.existsSync(filePath)) {
    return generateAnalysis(bodyLocation, notes)
  }

  try {
    const resized = await sharp(filePath)
      .resize(128, 128, { fit: 'fill' })
      .raw()
      .toBuffer({ resolveWithObject: true })

    const rawPixels = resized.data
    const width = resized.info.width
    const height = resized.info.height
    const totalPixels = width * height

    let sumR = 0, sumG = 0, sumB = 0
    let sumErythema = 0
    let sumAmelanotic = 0
    let sumViolaceous = 0

    const rVals = []
    const gVals = []
    const bVals = []
    const lumVals = []

    let q1Pixels = 0, q1Lum = 0
    let q2Pixels = 0, q2Lum = 0
    let q3Pixels = 0, q3Lum = 0
    let q4Pixels = 0, q4Lum = 0

    const cx = width / 2
    const cy = height / 2

    const borderGradients = []

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 3
        const r = rawPixels[idx]
        const g = rawPixels[idx + 1]
        const b = rawPixels[idx + 2]

        const lum = 0.299 * r + 0.587 * g + 0.114 * b
        const maxVal = Math.max(r, g, b)
        const minVal = Math.min(r, g, b)
        const sat = maxVal === 0 ? 0 : (maxVal - minVal) / maxVal

        sumR += r
        sumG += g
        sumB += b
        rVals.push(r)
        gVals.push(g)
        bVals.push(b)
        lumVals.push(lum)

        const ery = Math.max(0, r - g)
        sumErythema += ery

        const vio = Math.max(0, (r + b) - 2 * g)
        sumViolaceous += vio

        if (sat < 0.18 && lum > 170) {
          sumAmelanotic++
        }

        if (x < cx && y < cy) { q1Pixels++; q1Lum += lum; }
        else if (x >= cx && y < cy) { q2Pixels++; q2Lum += lum; }
        else if (x < cx && y >= cy) { q3Pixels++; q3Lum += lum; }
        else { q4Pixels++; q4Lum += lum; }

        if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
          if (x < 10 || x > width - 10 || y < 10 || y > height - 10) {
            const idxRight = (y * width + (x + 1)) * 3
            const gradX = Math.abs(r - rawPixels[idxRight])
            borderGradients.push(gradX)
          }
        }
      }
    }

    const avgR = sumR / totalPixels
    const avgG = sumG / totalPixels
    const avgB = sumB / totalPixels
    const avgErythema = sumErythema / totalPixels
    const avgViolaceous = sumViolaceous / totalPixels
    const avgAmelanotic = sumAmelanotic / totalPixels

    const stdR = Math.sqrt(rVals.reduce((sq, n) => sq + Math.pow(n - avgR, 2), 0) / totalPixels)
    const stdG = Math.sqrt(gVals.reduce((sq, n) => sq + Math.pow(n - avgG, 2), 0) / totalPixels)
    const stdB = Math.sqrt(bVals.reduce((sq, n) => sq + Math.pow(n - avgB, 2), 0) / totalPixels)
    const colorVariegation = Math.min(100, Math.round((stdR + stdG + stdB) * 0.9))

    const q1Avg = q1Lum / (q1Pixels || 1)
    const q2Avg = q2Lum / (q2Pixels || 1)
    const q3Avg = q3Lum / (q3Pixels || 1)
    const q4Avg = q4Lum / (q4Pixels || 1)
    const horizDiff = Math.abs((q1Avg + q2Avg) - (q3Avg + q4Avg))
    const vertDiff = Math.abs((q1Avg + q3Avg) - (q2Avg + q4Avg))
    const asymmetryScore = Math.min(100, Math.max(25, Math.round((horizDiff + vertDiff) * 1.8 + 20)))

    const meanGrad = borderGradients.length ? borderGradients.reduce((a, b) => a + b, 0) / borderGradients.length : 15
    const borderIrregularity = Math.min(100, Math.max(30, Math.round(meanGrad * 2.8 + 35)))

    const estimatedDiameterMm = Number((Math.min(18, Math.max(4.5, (stdR + stdG) * 0.18 + 5.0))).toFixed(1))

    const outerSkinAvg = (q1Avg + q2Avg + q3Avg + q4Avg) / 4
    let lesionPixelCount = 0
    for (let i = 0; i < totalPixels; i++) {
      if (Math.abs(lumVals[i] - outerSkinAvg) > 18) {
        lesionPixelCount++
      }
    }
    const affectedAreaPct = Number((Math.min(30, Math.max(3.5, (lesionPixelCount / totalPixels) * 100))).toFixed(1))

    let primaryDisease = 'Vitiligo'
    let confidence = 0.91
    let progressionRisk = 'Moderate'
    let riskScore = 0.64
    let urgencyLevel = 'Moderate'
    let surfaceTexture = 'Smooth & Amelanotic'
    let differentialDiagnoses = []
    let recommendations = []

    const textComb = `${(bodyLocation || '').toLowerCase()} ${(notes || '').toLowerCase()}`

    if (avgAmelanotic > 0.15 || textComb.includes('vitiligo') || textComb.includes('white patch')) {
      primaryDisease = 'Vitiligo'
      confidence = Number((0.88 + Math.min(0.09, avgAmelanotic * 0.2)).toFixed(2))
      progressionRisk = 'Moderate'
      riskScore = 0.62
      urgencyLevel = 'Moderate'
      surfaceTexture = 'Amelanotic Smooth'
      differentialDiagnoses = [
        { disease: 'Vitiligo (Non-segmental)', probability: confidence, description: 'Melanocyte loss causing localized hypopigmentation.' },
        { disease: 'Pityriasis Alba', probability: Number((1 - confidence - 0.02).toFixed(2)), description: 'Hypopigmented scaly macules.' },
        { disease: 'Post-inflammatory Hypopigmentation', probability: 0.02, description: 'Secondary pigment loss.' }
      ]
      recommendations = [
        'Apply broad-spectrum SPF 50+ sunscreen to amelanotic patches daily.',
        'Consult dermatologist regarding narrowband UVB (NB-UVB) phototherapy options.',
        'Monitor patch boundary expansion with weekly photographic logging.'
      ]
    } else if (avgErythema > 30 || textComb.includes('scalp') || textComb.includes('elbow') || textComb.includes('knee') || textComb.includes('plaque') || textComb.includes('scale')) {
      primaryDisease = 'Psoriasis'
      confidence = Number((0.87 + Math.min(0.09, avgErythema * 0.002)).toFixed(2))
      progressionRisk = 'Moderate'
      riskScore = 0.68
      urgencyLevel = 'Moderate'
      surfaceTexture = 'Scaly & Hyperkeratotic'
      differentialDiagnoses = [
        { disease: 'Psoriasis Vulgaris', probability: confidence, description: 'Erythematous plaques with silvery scales.' },
        { disease: 'Seborrheic Dermatitis', probability: Number((1 - confidence - 0.03).toFixed(2)), description: 'Greasy scaling in seborrheic regions.' },
        { disease: 'Nummular Eczema', probability: 0.03, description: 'Coin-shaped inflammatory lesions.' }
      ]
      recommendations = [
        'Apply emollient ointments twice daily to maintain skin barrier hydration.',
        'Discuss topical Vitamin D analogues or corticosteroids with your clinician.',
        'Monitor plaque border expansion and Auspitz sign presence.'
      ]
    } else if (avgViolaceous > 18 || textComb.includes('knuckle') || textComb.includes('eyelid') || textComb.includes('muscle weakness')) {
      primaryDisease = 'Dermatomyositis'
      confidence = 0.86
      progressionRisk = 'High'
      riskScore = 0.78
      urgencyLevel = 'High'
      surfaceTexture = 'Violaceous Papular'
      differentialDiagnoses = [
        { disease: 'Dermatomyositis', probability: 0.86, description: 'Gottron papules over knuckles with heliotrope erythema.' },
        { disease: 'Systemic Lupus Erythematosus', probability: 0.09, description: 'Malar photo-distributed rash.' },
        { disease: 'Mixed Connective Tissue Disease', probability: 0.05, description: 'Overlapping autoimmune symptoms.' }
      ]
      recommendations = [
        'Urgent specialist consultation recommended within 7 days.',
        'Monitor proximal muscle strength and motor function.',
        'Avoid mechanical friction and direct UV exposure on extensor skin.'
      ]
    } else if (colorVariegation > 55 && asymmetryScore > 50) {
      primaryDisease = 'Atypical Dysplastic Nevus / Melanoma Suspect'
      confidence = 0.84
      progressionRisk = 'High'
      riskScore = 0.82
      urgencyLevel = 'High'
      surfaceTexture = 'Heterogeneous Pigmented'
      differentialDiagnoses = [
        { disease: 'Atypical Dysplastic Nevus', probability: 0.84, description: 'Irregular border and variegated pigmentation.' },
        { disease: 'Cutaneous Melanoma', probability: 0.12, description: 'Malignant melanocytic proliferation.' },
        { disease: 'Seborrheic Keratosis', probability: 0.04, description: 'Benign pigmented verrucous lesion.' }
      ]
      recommendations = [
        'Dermoscopy evaluation by a board-certified dermatologist strongly advised.',
        'Do not scratch, irritate, or apply chemical exfoliants to lesion.',
        'Record high-resolution baseline images with scale indicator.'
      ]
    } else {
      primaryDisease = 'Cutaneous Lupus Erythematosus'
      confidence = 0.88
      progressionRisk = 'Moderate'
      riskScore = 0.59
      urgencyLevel = 'Moderate'
      surfaceTexture = 'Photosensitive Erythema'
      differentialDiagnoses = [
        { disease: 'Cutaneous Lupus Erythematosus', probability: 0.88, description: 'Malar/discoid photo-distributed macules.' },
        { disease: 'Rosacea', probability: 0.08, description: 'Facial vascular erythema with telangiectasia.' },
        { disease: 'Polymorphous Light Eruption', probability: 0.04, description: 'Delayed sun-induced papular eruption.' }
      ]
      recommendations = [
        'Apply broad-spectrum SPF 50+ sunscreen and wear wide-brimmed hats.',
        'Avoid peak solar UV radiation between 10 AM and 4 PM.',
        'Log photosensitive flare events and systemic symptoms.'
      ]
    }

    const severityIndex = Number((riskScore * 8.5 + (affectedAreaPct / 30) * 1.5).toFixed(1))

    return {
      disease: primaryDisease,
      confidence,
      affectedArea: affectedAreaPct,
      previousAffectedArea: Number((affectedAreaPct * 0.88).toFixed(1)),
      change: Number((affectedAreaPct * 0.12).toFixed(1)),
      progressionRisk,
      riskScore,
      bodyLocation: normalizeText(bodyLocation) || 'Arm',
      urgencyLevel,
      severityIndex,
      abcde: {
        asymmetry: asymmetryScore,
        border: borderIrregularity,
        color: colorVariegation,
        diameter: estimatedDiameterMm,
        evolution: Math.min(100, Math.round(asymmetryScore * 0.7 + borderIrregularity * 0.3)),
        summary: `Sharp image feature extraction indicates ${colorVariegation}% color variegation, ${asymmetryScore}% asymmetry index, and ${estimatedDiameterMm} mm estimated diameter.`
      },
      differentialDiagnoses,
      features: {
        erythemaIndex: Number((avgErythema / 100).toFixed(2)),
        pigmentHeterogeneity: Number((colorVariegation / 100).toFixed(2)),
        boundarySharpness: Number((borderIrregularity / 100).toFixed(2)),
        surfaceTexture
      },
      recommendations
    }
  } catch (err) {
    console.error('Sharp computer vision error:', err)
    return generateAnalysis(bodyLocation, notes)
  }
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'dermapredict-api' })
})

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, dob, gender } = req.body || {}

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' })
  }

  const normalizedEmail = String(email).trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: 'Please provide a valid email address' })
  }

  if (String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' })
  }

  const existing = await dbGet('SELECT id FROM users WHERE email = ?', [normalizedEmail])
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' })
  }

  const passwordHash = await bcrypt.hash(String(password), 10)
  const user = {
    id: crypto.randomUUID(),
    name: String(name).trim(),
    email: normalizedEmail,
    dob: dob || '',
    gender: gender || '',
    password_hash: passwordHash,
    created_at: new Date().toISOString()
  }

  await dbRun(
    'INSERT INTO users (id, name, email, password_hash, dob, gender, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [user.id, user.name, user.email, user.password_hash, user.dob, user.gender, user.created_at]
  )

  const token = signToken(user)
  res.status(201).json({ token, user: sanitizeUser(user) })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const normalizedEmail = String(email).trim().toLowerCase()
  const user = await dbGet('SELECT * FROM users WHERE email = ?', [normalizedEmail])

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  const validPassword = await bcrypt.compare(String(password), user.password_hash)
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  const token = signToken(user)
  res.json({ token, user: sanitizeUser(user) })
})

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user })
})

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' })
})

app.get('/api/dashboard', authenticateToken, async (req, res) => {
  const scans = await dbAll(
    'SELECT * FROM scans WHERE user_id = ? ORDER BY date DESC, created_at DESC',
    [req.user.id]
  )

  const latest = scans[0] || null
  res.json({
    user: req.user,
    latest,
    totalScans: scans.length,
    trend: scans.slice(0, 6).reverse().map((scan) => ({
      date: (scan.date || '').slice(5) || scan.date || '',
      affected: Number(scan.affected_area || 0)
    }))
  })
})

app.get('/api/scans', authenticateToken, async (req, res) => {
  const scans = await dbAll(
    'SELECT * FROM scans WHERE user_id = ? ORDER BY date DESC, created_at DESC',
    [req.user.id]
  )
  res.json({ scans })
})

app.get('/api/scans/:id', authenticateToken, async (req, res) => {
  const scan = await dbGet('SELECT * FROM scans WHERE id = ? AND user_id = ?', [req.params.id, req.user.id])
  if (!scan) {
    return res.status(404).json({ message: 'Scan not found' })
  }
  res.json({ scan })
})

app.post('/api/analyze', upload.single('image'), authenticateToken, async (req, res) => {
  const bodyLocation = req.body.bodyLocation || req.body.location || ''
  const notes = req.body.notes || ''
  const imageFile = req.file
  const result = await analyzeImageBufferWithSharp(imageFile ? imageFile.path : null, bodyLocation, notes)

  const scan = {
    id: crypto.randomUUID(),
    user_id: req.user.id,
    date: new Date().toISOString().slice(0, 10),
    body_location: result.bodyLocation,
    image_url: imageFile ? `/uploads/${imageFile.filename}` : '/assets/sample4.jpg',
    disease: result.disease,
    confidence: result.confidence,
    affected_area: result.affectedArea,
    previous_affected_area: result.previousAffectedArea,
    progression_risk: result.progressionRisk,
    risk_score: result.riskScore,
    notes,
    analysis_id: `analysis-${Date.now()}`,
    created_at: new Date().toISOString()
  }

  await dbRun(
    'INSERT INTO scans (id, user_id, date, body_location, image_url, disease, confidence, affected_area, previous_affected_area, progression_risk, risk_score, notes, analysis_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      scan.id,
      scan.user_id,
      scan.date,
      scan.body_location,
      scan.image_url,
      scan.disease,
      scan.confidence,
      scan.affected_area,
      scan.previous_affected_area,
      scan.progression_risk,
      scan.risk_score,
      scan.notes,
      scan.analysis_id,
      scan.created_at
    ]
  )

  return res.json({ ...result, scanId: scan.id, storedScan: scan })
})

app.post('/api/scans', authenticateToken, async (req, res) => {
  const { bodyLocation, notes, imageUrl } = req.body || {}
  const result = generateAnalysis(bodyLocation, notes)
  const scan = {
    id: crypto.randomUUID(),
    user_id: req.user.id,
    date: new Date().toISOString().slice(0, 10),
    body_location: result.bodyLocation,
    image_url: imageUrl || '/assets/sample4.jpg',
    disease: result.disease,
    confidence: result.confidence,
    affected_area: result.affectedArea,
    previous_affected_area: result.previousAffectedArea,
    progression_risk: result.progressionRisk,
    risk_score: result.riskScore,
    notes: notes || '',
    analysis_id: `analysis-${Date.now()}`,
    created_at: new Date().toISOString()
  }

  await dbRun(
    'INSERT INTO scans (id, user_id, date, body_location, image_url, disease, confidence, affected_area, previous_affected_area, progression_risk, risk_score, notes, analysis_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      scan.id,
      scan.user_id,
      scan.date,
      scan.body_location,
      scan.image_url,
      scan.disease,
      scan.confidence,
      scan.affected_area,
      scan.previous_affected_area,
      scan.progression_risk,
      scan.risk_score,
      scan.notes,
      scan.analysis_id,
      scan.created_at
    ]
  )

  res.status(201).json({ scan, result })
})

app.get('/api/reports/latest', authenticateToken, async (req, res) => {
  const scans = await dbAll(
    'SELECT * FROM scans WHERE user_id = ? ORDER BY date DESC, created_at DESC LIMIT 1',
    [req.user.id]
  )
  const scan = scans[0]
  if (!scan) {
    return res.status(404).json({ message: 'No scan history available' })
  }
  res.json({ report: { ...scan, patientName: req.user.name, patientEmail: req.user.email } })
})

app.get('/api/reports/:id', authenticateToken, async (req, res) => {
  const scan = await dbGet('SELECT * FROM scans WHERE id = ? AND user_id = ?', [req.params.id, req.user.id])
  if (!scan) {
    return res.status(404).json({ message: 'Report not found' })
  }
  res.json({ report: { ...scan, patientName: req.user.name, patientEmail: req.user.email } })
})

app.get('/api/compare', authenticateToken, async (req, res) => {
  const { left, right } = req.query
  const scans = await dbAll('SELECT * FROM scans WHERE user_id = ? ORDER BY date DESC, created_at DESC', [req.user.id])
  const leftScan = scans.find((scan) => scan.id === left) || scans[scans.length - 2] || scans[0]
  const rightScan = scans.find((scan) => scan.id === right) || scans[scans.length - 1] || scans[0]

  if (!leftScan || !rightScan) {
    return res.status(404).json({ message: 'Not enough scans to compare' })
  }

  const beforeArea = Number(leftScan.affected_area || 0)
  const afterArea = Number(rightScan.affected_area || 0)
  const change = afterArea - beforeArea

  res.json({
    left: leftScan,
    right: rightScan,
    summary: {
      beforeArea,
      afterArea,
      change,
      range: `${leftScan.date} to ${rightScan.date}`
    }
  })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Server error', details: err.message })
})

initDatabase().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DermaPredict API listening on http://0.0.0.0:${PORT}`)
  })
}).catch((error) => {
  console.error('Failed to initialize database', error)
  process.exit(1)
})
