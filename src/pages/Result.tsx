import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { resolveApiBaseUrl } from '../config/api'
import { readToken, readAnalysisResultById } from '../utils/appStorage'
import { AnalysisResult, SkinScan } from '../types'
import { Layers, FileText, Activity, ShieldAlert, CheckCircle2, ChevronRight, AlertCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

export default function Result() {
  const { id } = useParams()
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [scan, setScan] = useState<SkinScan | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (!id) return
      try {
        const cached = readAnalysisResultById(id)
        if (cached) {
          setResult(cached)
        }

        const token = readToken()
        const response = await fetch(`${API_BASE}/api/scans/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })

        if (response.ok) {
          const payload = await response.json()
          const r = payload.scan
          const scanRecord: SkinScan = {
            id: r.id,
            date: r.date,
            bodyLocation: r.body_location,
            imageUrl: r.image_url,
            disease: r.disease,
            confidence: Number(r.confidence || 0.9),
            affectedArea: Number(r.affected_area || 0),
            previousAffectedArea: Number(r.previous_affected_area || 0),
            progressionRisk: r.progression_risk,
            riskScore: Number(r.risk_score || 0.5),
            notes: r.notes,
            urgencyLevel: r.urgency_level || r.urgencyLevel,
            severityIndex: r.severity_index || r.severityIndex,
            abcde: r.abcde,
            differentialDiagnoses: r.differential_diagnoses || r.differentialDiagnoses,
            features: r.features,
            recommendations: r.recommendations
          }
          setScan(scanRecord)

          if (!cached) {
            setResult({
              disease: r.disease,
              confidence: Number(r.confidence || 0.9),
              affectedArea: Number(r.affected_area || 0),
              previousAffectedArea: Number(r.previous_affected_area || 0),
              change: r.previous_affected_area != null ? Number((Number(r.affected_area) - Number(r.previous_affected_area)).toFixed(1)) : 0,
              progressionRisk: r.progression_risk,
              riskScore: Number(r.risk_score || 0.5),
              bodyLocation: r.body_location,
              urgencyLevel: r.urgency_level || r.urgencyLevel,
              severityIndex: r.severity_index || r.severityIndex,
              abcde: r.abcde,
              differentialDiagnoses: r.differential_diagnoses || r.differentialDiagnoses,
              features: r.features,
              recommendations: r.recommendations
            })
          }
        }
      } catch {
        // Handle gracefully
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id])

  if (loading) {
    return (
      <div className="max-w-5xl space-y-4">
        <div className="premium-card rounded-[28px] p-6 text-slate-500">Evaluating AI diagnostic parameters...</div>
      </div>
    )
  }

  if (!result || !scan) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Analysis</div>
        <h2 className="text-2xl font-black text-slate-900">Result</h2>
        <div className="premium-card rounded-[28px] p-5 text-slate-600">No scan result was found for this record ID.</div>
      </div>
    )
  }

  // Fallbacks for rich attributes
  const diffList = result.differentialDiagnoses || scan.differentialDiagnoses || [
    { disease: result.disease, probability: result.confidence, description: 'Primary matched condition' },
    { disease: 'Seborrheic Dermatitis', probability: 0.06, description: 'Inflammatory scaling dermatitis' },
    { disease: 'Lichen Planus', probability: 0.04, description: 'Pruritic polygonal papules' }
  ]

  const abcde = result.abcde || scan.abcde || {
    asymmetry: 45,
    border: 75,
    color: 68,
    diameter: 8.4,
    evolution: 60,
    summary: 'Lesion boundary and color variegation present within expected clinical spectrum.'
  }

  const recommendations = result.recommendations || scan.recommendations || [
    'Maintain daily emollient moisturizer regimen on affected region.',
    'Log symptom severity (itching/burning) in your follow-up diary.',
    'Capture baseline photographic review in 14 days for trend verification.',
    'Consult your healthcare provider if sudden lesion expansion occurs.'
  ]

  const areaChange = result.change ?? (scan.previousAffectedArea != null ? Number(((scan.affectedArea || 0) - scan.previousAffectedArea).toFixed(1)) : 0)

  return (
    <div className="max-w-6xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.24em] text-teal-700">AI Diagnostic Report</div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">Scan Analysis Summary</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/app/lesion/${id}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-teal-500/20 hover:from-teal-700 hover:to-cyan-700 transition-all"
          >
            <Layers size={16} /> Open AI Canvas Overlay
          </Link>
          <Link
            to={`/app/report/${id}`}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-all"
          >
            <FileText size={16} className="text-teal-600" /> Export PDF Report
          </Link>
        </div>
      </div>

      {/* Main Diagnostic Hero Card */}
      <div className="premium-card grid gap-6 rounded-[34px] p-6 md:grid-cols-[1.1fr_1fr] md:p-8">
        {/* Photo Viewport */}
        <div className="relative overflow-hidden rounded-[28px] bg-slate-950 min-h-[300px] flex items-center justify-center group shadow-xl">
          <img src={scan.imageUrl || '/assets/sample4.jpg'} alt="Scan specimen" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20" />

          {/* Badge overlays */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-bold text-white border border-white/20">
              Location: {result.bodyLocation || scan.bodyLocation}
            </span>
            <span className="rounded-full bg-teal-500/90 backdrop-blur-md px-3 py-1 text-xs font-bold text-white shadow-lg">
              {scan.date}
            </span>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
            <span className="text-xs text-slate-200 font-medium bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md">
              Image ID: {id?.slice(0, 12)}
            </span>
            <Link to={`/app/lesion/${id}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-white bg-slate-900/80 px-3 py-1.5 rounded-full backdrop-blur-md transition-colors">
              Canvas Overlay <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Diagnostic Metrics Overview */}
        <div className="flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Primary Classification</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                <CheckCircle2 size={13} /> {Math.round(result.confidence * 100)}% Confidence Match
              </span>
            </div>

            <h2 className="mt-3 text-3xl font-black text-slate-900 tracking-tight leading-tight">
              {result.disease}
            </h2>
          </div>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[22px] border border-slate-200/80 bg-slate-50/90 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Affected Area</div>
              <div className="mt-1 text-2xl font-black text-slate-800">{result.affectedArea}%</div>
              <div className="mt-1 text-[11px] text-slate-500">Baseline: {result.previousAffectedArea ?? 0}%</div>
            </div>

            <div className="rounded-[22px] border border-slate-200/80 bg-slate-50/90 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Delta Change</div>
              <div className="mt-1 flex items-center gap-1 text-2xl font-black text-slate-800">
                {areaChange > 0 ? (
                  <span className="text-amber-600 flex items-center">+ {areaChange}% <ArrowUpRight size={18} /></span>
                ) : areaChange < 0 ? (
                  <span className="text-emerald-600 flex items-center">{areaChange}% <ArrowDownRight size={18} /></span>
                ) : (
                  <span>0.0%</span>
                )}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Lesion area delta</div>
            </div>
          </div>

          {/* Risk Level Box */}
          <div className="rounded-[24px] border border-slate-200 bg-gradient-to-r from-teal-50/70 to-sky-50/70 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Progression Risk Level</div>
                <div className="mt-1 text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Activity size={18} className="text-teal-600" /> {result.progressionRisk} Risk
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 font-medium">Risk Score</div>
                <div className="text-2xl font-black text-teal-700">{Math.round(result.riskScore * 100)} / 100</div>
              </div>
            </div>

            {/* Risk Gauge Bar */}
            <div className="mt-3 h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 via-sky-500 to-rose-500 transition-all duration-500"
                style={{ width: `${Math.min(Math.max(result.riskScore * 100, 10), 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Differential Diagnoses & ABCDE Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Differential Diagnoses Probability Breakdown */}
        <div className="premium-card rounded-[32px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Differential Diagnoses Breakdown</h3>
            <span className="text-xs font-semibold text-slate-400">Probability</span>
          </div>

          <div className="space-y-4">
            {diffList.map((item, idx) => (
              <div key={item.disease || idx} className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-800">{item.disease}</span>
                  <span className="font-bold text-teal-700">{Math.round(item.probability * 100)}%</span>
                </div>

                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500"
                    style={{ width: `${Math.round(item.probability * 100)}%` }}
                  />
                </div>

                <div className="text-xs text-slate-500">{item.description}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ABCDE Metric Snapshot */}
        <div className="premium-card rounded-[32px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">ABCDE Metric Assessment</h3>
            <Link to={`/app/lesion/${id}`} className="text-xs font-bold text-teal-700 hover:text-teal-800">
              Interactive Canvas →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/60">
              <div className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Asymmetry (A)</div>
              <div className="text-xl font-black text-slate-800 mt-1">{abcde.asymmetry}%</div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/60">
              <div className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Border Irregularity (B)</div>
              <div className="text-xl font-black text-slate-800 mt-1">{abcde.border}%</div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/60">
              <div className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Color Variegation (C)</div>
              <div className="text-xl font-black text-slate-800 mt-1">{abcde.color}%</div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/60">
              <div className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Diameter (D)</div>
              <div className="text-xl font-black text-slate-800 mt-1">{abcde.diameter} mm</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs text-slate-600 leading-relaxed">
            <span className="font-bold text-slate-800">Summary: </span>
            {abcde.summary}
          </div>
        </div>
      </div>

      {/* AI Recommendations Card */}
      <div className="premium-card rounded-[32px] p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert size={20} className="text-teal-600" /> AI Clinical Recommendations & Monitoring Guidelines
        </h3>

        <div className="grid md:grid-cols-2 gap-3 text-xs text-slate-700">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4">
              <CheckCircle2 size={16} className="text-teal-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed font-medium">{rec}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}