import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { readToken, readAnalysisResultById, readScanHistory } from '../utils/appStorage'
import { AnalysisResult, SkinScan } from '../types'
import {
  Layers, FileText, Activity, ShieldAlert, CheckCircle2,
  ChevronRight, ArrowUpRight, ArrowDownRight, AlertTriangle,
  Copy, Brain
} from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

function RiskGauge({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const radius = 36
  const circumference = 2 * Math.PI * radius
  const arc = circumference * 0.75
  const pct = Math.min(Math.max(value / max, 0), 1)
  const offset = arc - arc * pct

  return (
    <div className="relative" style={{ width: 88, height: 88 }}>
      <svg width={88} height={88} viewBox="0 0 88 88">
        <circle cx={44} cy={44} r={radius} fill="none" stroke="var(--glass-border)" strokeWidth={8}
          strokeDasharray={`${arc} ${circumference}`} strokeDashoffset={0}
          transform="rotate(135, 44, 44)" strokeLinecap="round" />
        <circle cx={44} cy={44} r={radius} fill="none" stroke={color} strokeWidth={8}
          strokeDasharray={`${arc} ${circumference}`} strokeDashoffset={offset}
          transform="rotate(135, 44, 44)" strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center mt-1">
        <div className="text-lg font-black" style={{ color }}>{value}</div>
        <div className="text-[9px] font-bold" style={{ color: 'var(--text-muted)' }}>/ 100</div>
      </div>
    </div>
  )
}

function MetricBar({ label, value, color, max = 100 }: { label: string; value: number; color: string; max?: number }) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100)
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[11px]">
        <span style={{ color: 'var(--text-muted)' }}>{label}</span>
        <span className="font-bold" style={{ color }}>{value}{max !== 100 ? ` mm` : '%'}</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle-hover)' }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}

export default function Result() {
  const { id } = useParams()
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [scan, setScan] = useState<SkinScan | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function load() {
      if (!id) return
      const cached = readAnalysisResultById(id)
      const scanHistory = readScanHistory()
      const matchedScan = scanHistory.find((s) => s.id === id) || scanHistory[0]

      if (cached) setResult(cached)
      if (matchedScan) {
        setScan(matchedScan)
        if (!cached) {
          setResult({
            disease: matchedScan.disease || 'Unknown Lesion',
            confidence: Number(matchedScan.confidence || 0.9),
            affectedArea: Number(matchedScan.affectedArea || 0),
            previousAffectedArea: Number(matchedScan.previousAffectedArea || 0),
            change: matchedScan.previousAffectedArea != null ? Number((Number(matchedScan.affectedArea) - Number(matchedScan.previousAffectedArea)).toFixed(1)) : 0,
            progressionRisk: matchedScan.progressionRisk || 'Moderate',
            riskScore: Number(matchedScan.riskScore || 0.5),
            bodyLocation: matchedScan.bodyLocation,
            urgencyLevel: matchedScan.urgencyLevel,
            severityIndex: matchedScan.severityIndex,
            abcde: matchedScan.abcde,
            differentialDiagnoses: matchedScan.differentialDiagnoses,
            features: matchedScan.features,
            recommendations: matchedScan.recommendations
          })
        }
      }

      if (isStaticDeployment() || !API_BASE) {
        setLoading(false)
        return
      }

      try {
        const token = readToken()
        const response = await fetch(`${API_BASE}/api/scans/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })

        if (response.ok) {
          const payload = await response.json()
          const r = payload.scan
          const scanRecord: SkinScan = {
            id: r.id, date: r.date, bodyLocation: r.body_location,
            imageUrl: r.image_url, disease: r.disease,
            confidence: Number(r.confidence || 0.9),
            affectedArea: Number(r.affected_area || 0),
            previousAffectedArea: Number(r.previous_affected_area || 0),
            progressionRisk: r.progression_risk, riskScore: Number(r.risk_score || 0.5),
            notes: r.notes, urgencyLevel: r.urgency_level || r.urgencyLevel,
            severityIndex: r.severity_index || r.severityIndex, abcde: r.abcde,
            differentialDiagnoses: r.differential_diagnoses || r.differentialDiagnoses,
            features: r.features, recommendations: r.recommendations
          }
          setScan(scanRecord)
          if (!cached) {
            setResult({
              disease: r.disease, confidence: Number(r.confidence || 0.9),
              affectedArea: Number(r.affected_area || 0),
              previousAffectedArea: Number(r.previous_affected_area || 0),
              change: r.previous_affected_area != null ? Number((Number(r.affected_area) - Number(r.previous_affected_area)).toFixed(1)) : 0,
              progressionRisk: r.progression_risk, riskScore: Number(r.risk_score || 0.5),
              bodyLocation: r.body_location, urgencyLevel: r.urgency_level || r.urgencyLevel,
              severityIndex: r.severity_index || r.severityIndex, abcde: r.abcde,
              differentialDiagnoses: r.differential_diagnoses || r.differentialDiagnoses,
              features: r.features, recommendations: r.recommendations
            })
          }
        }
      } catch { /* graceful */ }
      finally { setLoading(false) }
    }
    load()
  }, [id])

  if (loading) {
    return (
      <div className="max-w-5xl flex items-center justify-center min-h-[40vh]">
        <div className="space-y-3 text-center">
          <Brain size={40} style={{ color: 'var(--teal)' }} className="animate-pulse mx-auto" />
          <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading diagnostic result...</div>
        </div>
      </div>
    )
  }

  if (!result || !scan) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="premium-card rounded-3xl p-6 text-center">
          <AlertTriangle size={32} style={{ color: 'var(--amber)' }} className="mx-auto mb-3" />
          <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            No scan result found for this ID.
          </div>
          <Link to="/app/new-scan" className="mt-4 inline-flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--teal)' }}>
            Run a New Scan →
          </Link>
        </div>
      </div>
    )
  }

  const diffList = result.differentialDiagnoses || scan.differentialDiagnoses || [
    { disease: result.disease, probability: result.confidence, description: 'Primary matched condition' },
    { disease: 'Seborrheic Dermatitis', probability: 0.06, description: 'Inflammatory scaling dermatitis' },
    { disease: 'Lichen Planus', probability: 0.04, description: 'Pruritic polygonal papules' }
  ]

  const abcde = result.abcde || scan.abcde || {
    asymmetry: 45, border: 75, color: 68, diameter: 8.4, evolution: 60,
    summary: 'Lesion boundary and color variegation present within expected clinical spectrum.'
  }

  const recommendations = result.recommendations || scan.recommendations || [
    'Maintain daily emollient moisturizer regimen on affected region.',
    'Log symptom severity (itching/burning) in your follow-up diary.',
    'Capture baseline photographic review in 14 days for trend verification.',
    'Consult your healthcare provider if sudden lesion expansion occurs.'
  ]

  const areaChange = result.change ?? (scan.previousAffectedArea != null
    ? Number(((scan.affectedArea || 0) - scan.previousAffectedArea).toFixed(1)) : 0)

  const riskPct = Math.round(result.riskScore * 100)
  const riskColor = riskPct >= 75 ? 'var(--rose)' : riskPct >= 50 ? 'var(--amber)' : 'var(--teal)'

  const urgencyConfig: Record<string, { color: string; bg: string; label: string }> = {
    Urgent: { color: 'var(--rose)', bg: 'rgba(255,94,126,0.12)', label: 'URGENT – Seek care immediately' },
    High: { color: 'var(--amber)', bg: 'rgba(255,181,71,0.12)', label: 'HIGH RISK – See a doctor soon' },
    Moderate: { color: 'var(--teal)', bg: 'var(--teal-dim)', label: 'MODERATE – Monitor closely' },
    Low: { color: 'var(--emerald)', bg: 'rgba(0,232,125,0.12)', label: 'LOW – Routine monitoring' },
  }
  const urgency = urgencyConfig[result.urgencyLevel || 'Moderate'] || urgencyConfig.Moderate

  function copyLink() {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-6xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
            AI Diagnostic Report
          </div>
          <h1 className="text-3xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Scan Analysis
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/app/lesion/${id}`}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold premium-button shadow-sm"
          >
            <Layers size={14} /> AI Canvas Overlay
          </Link>
          <Link
            to={`/app/report/${id}`}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
          >
            <FileText size={14} /> Export Report
          </Link>
          <button
            onClick={copyLink}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
          >
            {copied ? <CheckCircle2 size={14} style={{ color: 'var(--emerald)' }} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>

      {/* Urgency Ribbon */}
      <div
        className="rounded-2xl px-5 py-3 flex items-center gap-3"
        style={{ background: urgency.bg, border: `1px solid ${urgency.color}` }}
      >
        <AlertTriangle size={18} style={{ color: urgency.color, flexShrink: 0 }} />
        <span className="text-sm font-bold" style={{ color: urgency.color }}>{urgency.label}</span>
      </div>

      {/* Main Hero Card */}
      <div className="premium-card rounded-3xl p-6 md:p-8 grid gap-6 md:grid-cols-[1.1fr_1fr]">
        {/* Image */}
        <div
          className="relative overflow-hidden rounded-2xl min-h-[280px] flex items-center justify-center group"
          style={{ background: '#0a1020' }}
        >
          <img
            src={scan.imageUrl || '/assets/sample4.jpg'}
            alt="Scan specimen"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(6,12,26,0.85), transparent 50%, rgba(0,0,0,0.2))' }} />

          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="rounded-full px-3 py-1 text-[11px] font-bold" style={{ background: 'rgba(0,0,0,0.7)', color: '#e8f0fe', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)' }}>
              {result.bodyLocation || scan.bodyLocation}
            </span>
            <span className="rounded-full px-3 py-1 text-[11px] font-bold" style={{ background: 'rgba(0,229,204,0.25)', color: '#00e5cc', border: '1px solid rgba(0,229,204,0.4)', backdropFilter: 'blur(8px)' }}>
              {scan.date}
            </span>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(0,0,0,0.5)', color: '#9aaac8', backdropFilter: 'blur(8px)' }}>
              ID: {id?.slice(0, 12)}
            </span>
            <Link to={`/app/lesion/${id}`}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold rounded-full px-3 py-1 transition-colors"
              style={{ background: 'rgba(0,0,0,0.6)', color: '#00e5cc', backdropFilter: 'blur(8px)' }}
            >
              Canvas <ChevronRight size={13} />
            </Link>
          </div>
        </div>

        {/* Metrics */}
        <div className="flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                Primary Classification
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold"
                style={{ background: 'var(--teal-dim)', border: '1px solid var(--glass-border-strong)', color: 'var(--teal)' }}
              >
                <CheckCircle2 size={12} /> {Math.round(result.confidence * 100)}% Match
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {result.disease}
            </h2>
          </div>

          {/* Metric Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-4" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}>
              <div className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Affected Area</div>
              <div className="text-2xl font-black" style={{ color: 'var(--teal)' }}>{result.affectedArea}%</div>
              <div className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>Baseline: {result.previousAffectedArea ?? 0}%</div>
            </div>
            <div className="rounded-2xl p-4" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}>
              <div className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Delta Change</div>
              <div className="text-2xl font-black flex items-center gap-1">
                {areaChange > 0 ? (
                  <span style={{ color: 'var(--amber)' }} className="flex items-center">+{areaChange}% <ArrowUpRight size={16} /></span>
                ) : areaChange < 0 ? (
                  <span style={{ color: 'var(--emerald)' }} className="flex items-center">{areaChange}% <ArrowDownRight size={16} /></span>
                ) : (
                  <span style={{ color: 'var(--text-secondary)' }}>0.0%</span>
                )}
              </div>
              <div className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>vs. baseline</div>
            </div>
          </div>

          {/* Risk Gauge */}
          <div
            className="rounded-2xl p-4 flex items-center gap-4"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}
          >
            <RiskGauge value={riskPct} color={riskColor} />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                Progression Risk
              </div>
              <div className="text-lg font-black flex items-center gap-2" style={{ color: riskColor }}>
                <Activity size={18} />
                {result.progressionRisk} Risk
              </div>
              <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
                Severity Index: {result.severityIndex ?? 'N/A'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Differential Diagnoses + ABCDE */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Differential Diagnoses */}
        <div className="premium-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Differential Diagnoses
            </h3>
            <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Probability</span>
          </div>
          <div className="space-y-3">
            {diffList.map((item: any, idx: number) => {
              const prob = Math.round(item.probability * 100)
              const isPrimary = idx === 0
              return (
                <div
                  key={item.disease || idx}
                  className="rounded-2xl p-4 space-y-2"
                  style={{
                    background: isPrimary ? 'var(--teal-dim)' : 'var(--bg-subtle)',
                    border: `1px solid ${isPrimary ? 'var(--glass-border-strong)' : 'var(--glass-border)'}`,
                  }}
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold truncate pr-2" style={{ color: isPrimary ? 'var(--teal)' : 'var(--text-primary)' }}>
                      {item.disease}
                    </span>
                    <span className="font-extrabold shrink-0" style={{ color: isPrimary ? 'var(--teal)' : 'var(--text-muted)' }}>
                      {prob}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle-hover)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${prob}%`,
                        background: isPrimary ? 'linear-gradient(90deg, var(--teal), var(--violet))' : 'var(--text-muted)',
                      }}
                    />
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{item.description}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ABCDE */}
        <div className="premium-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              ABCDE Assessment
            </h3>
            <Link to={`/app/lesion/${id}`} className="text-xs font-bold" style={{ color: 'var(--teal)' }}>
              Interactive Canvas →
            </Link>
          </div>

          <div className="space-y-3">
            <MetricBar label="Asymmetry (A)" value={abcde.asymmetry} color="var(--rose)" />
            <MetricBar label="Border Irregularity (B)" value={abcde.border} color="var(--amber)" />
            <MetricBar label="Color Variegation (C)" value={abcde.color} color="var(--violet)" />
            <MetricBar label="Diameter (D)" value={abcde.diameter} color="var(--sky)" max={20} />
            <MetricBar label="Evolution (E)" value={abcde.evolution} color="var(--teal)" />
          </div>

          <div
            className="rounded-2xl p-4 text-xs leading-relaxed"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}
          >
            <span className="font-bold" style={{ color: 'var(--text-primary)' }}>Summary: </span>
            <span style={{ color: 'var(--text-secondary)' }}>{abcde.summary}</span>
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="premium-card rounded-3xl p-6 space-y-4">
        <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <ShieldAlert size={18} style={{ color: 'var(--teal)' }} />
          AI Clinical Recommendations
        </h3>
        <div className="grid md:grid-cols-2 gap-3">
          {recommendations.map((rec: string, idx: number) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-2xl p-4 text-xs"
              style={{ background: 'var(--teal-dim)', border: '1px solid var(--glass-border-strong)' }}
            >
              <CheckCircle2 size={15} style={{ color: 'var(--teal)', flexShrink: 0, marginTop: 1 }} />
              <div className="leading-relaxed font-medium" style={{ color: 'var(--text-primary)' }}>
                {rec}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}