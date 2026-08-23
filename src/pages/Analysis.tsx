import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { analyzeSkinImage } from '../services/aiService'
import { readScanDraft, readScanHistory, writeAnalysisResult, writeScanHistory, readNotifications, writeNotifications } from '../utils/appStorage'
import { normalizeSkinScan } from '../utils/scanHelper'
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
        await new Promise((r) => setTimeout(r, 650))
      }

      const result = await analyzeSkinImage(uploadedFile || scanDraft.image || 'mock', {
        bodyLocation: scanDraft.location,
        notes: scanDraft.notes
      })

      const storedScan = (result as any).storedScan
      const userImage = scanDraft.image || (uploadedFile instanceof File ? URL.createObjectURL(uploadedFile) : null) || storedScan?.image_url || '/assets/sample4.jpg'

      const rawScan = {
        id: storedScan?.id || scanDraft.id || `scan-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        bodyLocation: scanDraft.location || result.bodyLocation || 'Arm',
        imageUrl: userImage,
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

      const scan = normalizeSkinScan(rawScan)
      const history = readScanHistory()
      const existing = history.filter((e: any) => e.id !== scan.id)
      writeScanHistory([scan, ...existing])
      writeAnalysisResult(scan.id, result)

      // Add user notification for completed scan
      try {
        const notifs = readNotifications()
        const newNotif = {
          id: Date.now(),
          title: `📸 New Scan: ${scan.disease}`,
          detail: `Photographic scan for ${scan.bodyLocation} recorded with ${Math.round((Number(scan.confidence) || 0.9) * 100)}% confidence and ${scan.affectedArea}% surface coverage.`,
          level: scan.progressionRisk === 'High' || scan.progressionRisk === 'Urgent' ? ('warning' as const) : ('success' as const),
          time: 'Just now',
          read: false
        }
        writeNotifications([newNotif, ...notifs])
      } catch {
        // ignore notification write error
      }

      nav(`/app/result/${scan.id}`)
    }

    run()
  }, [location.state, nav])

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[70vh] space-y-8 animate-fade-in-up">
      {/* Central pulsing ring */}
      <div className="relative flex items-center justify-center">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${100 + i * 40}px`,
              height: `${100 + i * 40}px`,
              border: `1px solid var(--teal)`,
              opacity: 0.3 - i * 0.08,
              animation: `ripple ${1.5 + i * 0.5}s ease-out ${i * 0.3}s infinite`,
            }}
          />
        ))}
        <div
          className="flex h-20 w-20 items-center justify-center rounded-3xl z-10 relative shadow-lg"
          style={{
            background: 'linear-gradient(135deg, var(--teal-dim), var(--violet-dim))',
            border: '1px solid var(--glass-border-strong)',
          }}
        >
          <Brain size={36} style={{ color: 'var(--teal)' }} className="animate-pulse" />
        </div>
      </div>

      {/* Title */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
          AI Analysis in Progress
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Computer vision engine processing morphological features...
        </p>
      </div>

      {/* Steps list */}
      <div className="w-full premium-card rounded-3xl p-6 space-y-3">
        {STEPS.map((s, i) => {
          const status = i < step ? 'done' : i === step ? 'active' : 'pending'
          return (
            <div
              key={s.label}
              className="flex items-center gap-4 rounded-2xl px-4 py-3 transition-all duration-300"
              style={{
                background: status === 'active'
                  ? 'var(--teal-dim)'
                  : 'transparent',
                border: status === 'active'
                  ? '1px solid var(--glass-border-strong)'
                  : '1px solid transparent',
              }}
            >
              {/* Icon / Status */}
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all"
                style={
                  status === 'done'
                    ? { background: 'rgba(0,232,125,0.15)', color: 'var(--emerald)' }
                    : status === 'active'
                    ? { background: 'var(--teal-dim)', color: 'var(--teal)' }
                    : { background: 'var(--bg-subtle)', color: 'var(--text-muted)' }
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
                    color: status === 'done' ? 'var(--emerald)' : status === 'active' ? 'var(--teal)' : 'var(--text-muted)',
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
                  style={{ background: 'var(--teal)' }}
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
          <span style={{ color: 'var(--teal)', fontWeight: 700 }}>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle-hover)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.round(((step + 1) / STEPS.length) * 100)}%`,
              background: 'linear-gradient(90deg, var(--teal), var(--violet))',
            }}
          />
        </div>
      </div>
    </div>
  )
}
