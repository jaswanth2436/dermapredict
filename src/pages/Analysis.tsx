import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { analyzeSkinImage } from '../services/aiService'
import { readScanDraft, readScanHistory, writeAnalysisResult, writeScanHistory } from '../utils/appStorage'
import { CheckCircle2, Loader2, Zap, Brain, Microscope, BarChart3, GitCompare, TrendingUp } from 'lucide-react'

const STEPS = [
  { label: 'Image Quality Check', icon: Zap, detail: 'Evaluating resolution, focus & lighting metrics' },
  { label: 'Disease Classification', icon: Brain, detail: 'Running deep learning morphological classification' },
  { label: 'Lesion Segmentation', icon: Microscope, detail: 'Isolating lesion boundary via pixel analysis' },
  { label: 'Area Calculation', icon: BarChart3, detail: 'Computing affected surface area percentage' },
  { label: 'Historical Comparison', icon: GitCompare, detail: 'Comparing with previous scan baselines' },
  { label: 'Progression Prediction', icon: TrendingUp, detail: 'Generating risk score and progression forecast' },
]

export default function Analysis() {
  const [step, setStep] = useState(-1)
  const nav = useNavigate()
  const location = useLocation()

  useEffect(() => {
    async function run() {
      const scanDraft = (location.state as any)?.scanDraft || readScanDraft()
      if (!scanDraft) {
        nav('/app/new-scan')
        return
      }

      // Animate through steps
      for (let i = 0; i < STEPS.length; i++) {
        setStep(i)
        await new Promise((r) => setTimeout(r, 750))
      }

      const stateObj = location.state as any
      const uploadedFile = stateObj?.file

      const result = await analyzeSkinImage(uploadedFile || 'mock', {
        bodyLocation: scanDraft.location,
        notes: scanDraft.notes
      })

      const storedScan = (result as any).storedScan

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
      const existing = history.filter((e: any) => e.id !== scan.id)
      writeScanHistory([scan, ...existing])
      writeAnalysisResult(scan.id, result)
      nav(`/app/result/${scan.id}`)
    }

    run()
  }, [location.state, nav])

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[70vh] space-y-8 animate-fade-in-up">
      {/* Central pulsing ring */}
      <div className="relative flex items-center justify-center">
        {/* Outer rings */}
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${100 + i * 40}px`,
              height: `${100 + i * 40}px`,
              border: `1px solid rgba(0,229,204,${0.3 - i * 0.08})`,
              animation: `ripple ${1.5 + i * 0.5}s ease-out ${i * 0.3}s infinite`,
            }}
          />
        ))}
        {/* Center brain icon */}
        <div
          className="flex h-20 w-20 items-center justify-center rounded-3xl z-10 relative"
          style={{
            background: 'linear-gradient(135deg, rgba(0,229,204,0.2), rgba(124,92,255,0.2))',
            border: '1px solid rgba(0,229,204,0.3)',
            boxShadow: '0 0 40px rgba(0,229,204,0.25)',
          }}
        >
          <Brain size={36} style={{ color: '#00e5cc' }} className="animate-pulse" />
        </div>
      </div>

      {/* Title */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
          AI Analysis in Progress
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Computer vision engine processing your image...
        </p>
      </div>

      {/* Steps list */}
      <div
        className="w-full rounded-3xl p-6 space-y-3"
        style={{
          background: 'rgba(15,28,55,0.72)',
          border: '1px solid rgba(255,255,255,0.07)',
          backdropFilter: 'blur(16px)',
        }}
      >
        {STEPS.map((s, i) => {
          const status = i < step ? 'done' : i === step ? 'active' : 'pending'
          return (
            <div
              key={s.label}
              className="flex items-center gap-4 rounded-2xl px-4 py-3 transition-all duration-300"
              style={{
                background: status === 'active'
                  ? 'rgba(0,229,204,0.08)'
                  : 'transparent',
                border: status === 'active'
                  ? '1px solid rgba(0,229,204,0.2)'
                  : '1px solid transparent',
              }}
            >
              {/* Icon / Status */}
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all"
                style={
                  status === 'done'
                    ? { background: 'rgba(0,232,125,0.15)', color: '#00e87d' }
                    : status === 'active'
                    ? { background: 'rgba(0,229,204,0.15)', color: '#00e5cc' }
                    : { background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)' }
                }
              >
                {status === 'done' ? (
                  <CheckCircle2 size={18} />
                ) : status === 'active' ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <s.icon size={18} />
                )}
              </div>

              {/* Labels */}
              <div className="flex-1 min-w-0">
                <div
                  className="text-sm font-bold"
                  style={{
                    color: status === 'done' ? '#00e87d' : status === 'active' ? '#00e5cc' : 'var(--text-muted)',
                  }}
                >
                  {s.label}
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {status === 'active' ? s.detail : status === 'done' ? 'Completed ✓' : 'Pending'}
                </div>
              </div>

              {/* Status dot */}
              {status === 'active' && (
                <div
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ background: '#00e5cc', boxShadow: '0 0 8px #00e5cc' }}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Overall progress bar */}
      <div className="w-full space-y-2">
        <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          <span>Processing</span>
          <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.round(((step + 1) / STEPS.length) * 100)}%`,
              background: 'linear-gradient(90deg, #00e5cc, #7c5cff)',
              boxShadow: '0 0 12px rgba(0,229,204,0.4)',
            }}
          />
        </div>
      </div>
    </div>
  )
}
