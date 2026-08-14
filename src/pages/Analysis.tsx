import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { analyzeSkinImage } from '../services/aiService'
import { readScanDraft, readScanHistory, writeAnalysisResult, writeScanHistory } from '../utils/appStorage'

export default function Analysis() {
  const [step, setStep] = useState(0)
  const nav = useNavigate()
  const location = useLocation()

  useEffect(() => {
    async function run() {
      const scanDraft = (location.state as { scanDraft?: { id: string; fileName?: string; location?: string; notes?: string } } | null)?.scanDraft || readScanDraft()

      if (!scanDraft) {
        nav('/app/new-scan')
        return
      }

      const steps = [
        'Image quality check',
        'Disease classification',
        'Lesion segmentation',
        'Affected-area calculation',
        'Historical comparison',
        'Progression prediction'
      ]

      for (let i = 0; i < steps.length; i += 1) {
        setStep(i)
        await new Promise((resolve) => setTimeout(resolve, 700))
      }

      const stateObj = location.state as { scanDraft?: { id: string; fileName?: string; location?: string; notes?: string }; file?: File } | null
      const uploadedFile = stateObj?.file

      const result = await analyzeSkinImage(uploadedFile || 'mock', {
        bodyLocation: scanDraft.location,
        notes: scanDraft.notes
      })

      const storedScan = (result as { scanId?: string; storedScan?: { id?: string; image_url?: string } }).storedScan

      const scan = {
        id: storedScan?.id || scanDraft.id,
        date: new Date().toISOString().slice(0, 10),
        bodyLocation: scanDraft.location || result.bodyLocation || 'Arm',
        imageUrl: storedScan?.image_url || '/assets/sample4.jpg',
        disease: result.disease,
        confidence: result.confidence,
        affectedArea: result.affectedArea,
        previousAffectedArea: result.previousAffectedArea,
        progressionRisk: result.progressionRisk,
        riskScore: result.riskScore,
        notes: scanDraft.notes || '',
        analysisId: scanDraft.id,
        urgencyLevel: result.urgencyLevel,
        severityIndex: result.severityIndex,
        abcde: result.abcde,
        differentialDiagnoses: result.differentialDiagnoses,
        features: result.features,
        recommendations: result.recommendations
      }

      const history = readScanHistory()
      const existing = history.filter((entry) => entry.id !== scan.id)
      writeScanHistory([scan, ...existing])
      writeAnalysisResult(scan.id, result)
      nav(`/app/result/${scan.id}`)
    }

    run()
  }, [location.state, nav])

  const labels = ['Image quality', 'Classification', 'Segmentation', 'Area calc', 'Comparison', 'Prediction']

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold">Analyzing image</h2>
      <div className="p-4 rounded-lg border bg-white mt-4">
        <div className="space-y-3">
          {labels.map((label, index) => (
            <div key={label} className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${index <= step ? 'bg-primary' : 'bg-slate-200'}`} />
              <div className="flex-1">
                <div className="font-medium">{label}</div>
                <div className="text-xs text-slate-500">
                  {index < step ? 'Completed' : index === step ? 'In progress' : 'Pending'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
