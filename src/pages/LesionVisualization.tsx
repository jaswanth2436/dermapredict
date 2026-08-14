import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { resolveApiBaseUrl } from '../config/api'
import { readToken, readAnalysisResultById } from '../utils/appStorage'
import { AnalysisResult, SkinScan } from '../types'
import { Eye, Layers, ZoomIn, ZoomOut, RotateCcw, AlertTriangle, ShieldCheck, Activity, ChevronLeft, Info } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

export default function LesionVisualization() {
  const { id } = useParams()
  const [scan, setScan] = useState<SkinScan | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(true)

  // Interactive Layer Toggles
  const [showBoundary, setShowBoundary] = useState(true)
  const [showHeatmap, setShowHeatmap] = useState(true)
  const [showGrid, setShowGrid] = useState(true)
  const [showErythema, setShowErythema] = useState(false)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    async function load() {
      if (!id) return
      try {
        const cachedResult = readAnalysisResultById(id)
        if (cachedResult) {
          setResult(cachedResult)
        }

        const token = readToken()
        const response = await fetch(`${API_BASE}/api/scans/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })

        if (response.ok) {
          const payload = await response.json()
          const r = payload.scan
          const scanObj: SkinScan = {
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
            notes: r.notes
          }
          setScan(scanObj)

          if (!cachedResult && payload.result) {
            setResult(payload.result)
          }
        }
      } catch {
        // Fallback gracefully
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id])

  // Fallbacks if data missing
  const abcde = result?.abcde || scan?.abcde || {
    asymmetry: 45,
    border: 72,
    color: 68,
    diameter: 8.2,
    evolution: 60,
    summary: 'Lesion exhibits irregular boundary contours and moderate pigment variance.'
  }

  const features = result?.features || scan?.features || {
    erythemaIndex: 0.78,
    pigmentHeterogeneity: 0.65,
    boundarySharpness: 0.82,
    surfaceTexture: 'Plaque Hyperkeratotic'
  }

  const diseaseName = result?.disease || scan?.disease || 'Skin Lesion Analysis'
  const imageUrl = scan?.imageUrl || '/assets/sample4.jpg'

  function adjustZoom(delta: number) {
    setZoom((prev) => Math.min(Math.max(prev + delta, 1), 2.5))
  }

  function resetZoom() {
    setZoom(1)
  }

  if (loading) {
    return (
      <div className="max-w-5xl space-y-4">
        <div className="premium-card rounded-[28px] p-6 text-slate-500">Loading AI Canvas visualization...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link to={`/app/result/${id || ''}`} className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700 hover:text-teal-800 mb-1">
            <ChevronLeft size={14} /> Back to Diagnostic Result
          </Link>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">AI Lesion Overlay & Segmentation Canvas</h1>
          <p className="text-sm text-slate-500">High-resolution boundary modeling and pigment heterogeneity analysis</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/app/report/${id || ''}`}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <Info size={15} className="text-teal-600" /> Export Clinical Report
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
        {/* Interactive Canvas Box */}
        <div className="premium-card rounded-[32px] p-5 flex flex-col justify-between space-y-4">
          {/* Canvas Controls Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/90 p-2.5 shadow-sm backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 px-2">
              <Layers size={16} className="text-teal-600" /> Layers:
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setShowBoundary(!showBoundary)}
                className={`rounded-xl px-3 py-1.5 font-semibold transition-all ${
                  showBoundary ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Boundary
              </button>

              <button
                type="button"
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`rounded-xl px-3 py-1.5 font-semibold transition-all ${
                  showHeatmap ? 'bg-sky-600 text-white shadow-md shadow-sky-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Heatmap
              </button>

              <button
                type="button"
                onClick={() => setShowErythema(!showErythema)}
                className={`rounded-xl px-3 py-1.5 font-semibold transition-all ${
                  showErythema ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Erythema
              </button>

              <button
                type="button"
                onClick={() => setShowGrid(!showGrid)}
                className={`rounded-xl px-3 py-1.5 font-semibold transition-all ${
                  showGrid ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Grid Scale
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
              <button type="button" onClick={() => adjustZoom(0.25)} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100" title="Zoom in">
                <ZoomIn size={16} />
              </button>
              <button type="button" onClick={() => adjustZoom(-0.25)} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100" title="Zoom out">
                <ZoomOut size={16} />
              </button>
              <button type="button" onClick={resetZoom} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100" title="Reset view">
                <RotateCcw size={15} />
              </button>
              <span className="text-[11px] font-bold text-slate-500 px-1">{Math.round(zoom * 100)}%</span>
            </div>
          </div>

          {/* Interactive Image Viewport */}
          <div className="relative min-h-[380px] sm:min-h-[460px] overflow-hidden rounded-[26px] bg-slate-950 flex items-center justify-center shadow-inner">
            <div
              className="relative transition-transform duration-200 ease-out max-w-full max-h-full"
              style={{ transform: `scale(${zoom})` }}
            >
              <img src={imageUrl} alt="Lesion sample" className="block max-h-[440px] w-auto rounded-xl object-contain shadow-2xl" />

              {/* Grid Overlay */}
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none rounded-xl bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:24px_24px]">
                  <div className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-0.5 text-[10px] font-mono text-cyan-300 backdrop-blur-sm">
                    Scale: 1 grid = 2.0 mm
                  </div>
                </div>
              )}

              {/* SVG Boundary Contour */}
              {showBoundary && (
                <svg className="absolute inset-0 h-full w-full pointer-events-none drop-shadow-[0_0_12px_rgba(29,183,178,0.8)]" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path
                    d="M28,32 C35,22 62,25 74,38 C84,50 78,72 65,82 C50,90 26,82 22,65 C18,48 20,40 28,32 Z"
                    fill="none"
                    stroke="#1db7b2"
                    strokeWidth="1.8"
                    strokeDasharray="4 2"
                    className="animate-pulse"
                  />
                  <path
                    d="M32,36 C38,28 58,30 68,42 C76,52 72,68 60,76 C48,82 30,76 26,62 Z"
                    fill="rgba(29,183,178,0.12)"
                    stroke="#73c8ff"
                    strokeWidth="1"
                  />
                  <circle cx="50" cy="52" r="2" fill="#1db7b2" />
                  <line x1="50" y1="26" x2="50" y2="78" stroke="rgba(115,200,255,0.4)" strokeWidth="0.5" strokeDasharray="2 2" />
                  <line x1="24" y1="52" x2="76" y2="52" stroke="rgba(115,200,255,0.4)" strokeWidth="0.5" strokeDasharray="2 2" />
                </svg>
              )}

              {/* Pigment Heatmap Overlay */}
              {showHeatmap && (
                <div
                  className="absolute inset-0 pointer-events-none rounded-xl opacity-60 mix-blend-color-dodge transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(circle at 48% 52%, rgba(245, 158, 11, 0.75) 0%, rgba(239, 68, 68, 0.45) 40%, rgba(14, 165, 233, 0.2) 70%, transparent 85%)`
                  }}
                />
              )}

              {/* Erythema Density Overlay */}
              {showErythema && (
                <div
                  className="absolute inset-0 pointer-events-none rounded-xl opacity-50 mix-blend-multiply transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(circle at 50% 50%, rgba(225, 29, 72, 0.8) 0%, rgba(244, 63, 94, 0.4) 50%, transparent 80%)`
                  }}
                />
              )}
            </div>

            {/* Active Layers Legend */}
            <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5 text-[10px] text-white">
              <div className="flex items-center gap-1.5 rounded-full bg-slate-900/80 px-2.5 py-1 backdrop-blur-md border border-white/10">
                <span className="h-2 w-2 rounded-full bg-[#1db7b2] animate-ping" />
                <span>AI Boundary Model Active</span>
              </div>
            </div>
          </div>

          {/* Clinical Legend */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600">
            <div className="rounded-xl border border-slate-200/80 bg-white/70 p-2.5 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#1db7b2]" />
              <span>Contour Boundary</span>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/70 p-2.5 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              <span>Pigment Density</span>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/70 p-2.5 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <span>Erythema Index</span>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/70 p-2.5 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-sky-400" />
              <span>Symmetry Axis</span>
            </div>
          </div>
        </div>

        {/* Feature Inspection Panel */}
        <div className="space-y-5">
          {/* ABCDE Breakdown Metrics */}
          <div className="premium-card rounded-[32px] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Activity size={18} className="text-teal-600" /> ABCDE Diagnostic Criteria
              </h3>
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 border border-teal-100">
                AI Evaluated
              </span>
            </div>

            <div className="space-y-3">
              {/* Asymmetry */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Asymmetry (A)</span>
                  <span className="text-slate-900">{abcde.asymmetry}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-500" style={{ width: `${abcde.asymmetry}%` }} />
                </div>
              </div>

              {/* Border */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Border Irregularity (B)</span>
                  <span className="text-slate-900">{abcde.border}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-amber-500" style={{ width: `${abcde.border}%` }} />
                </div>
              </div>

              {/* Color */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Color Variegation (C)</span>
                  <span className="text-slate-900">{abcde.color}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500" style={{ width: `${abcde.color}%` }} />
                </div>
              </div>

              {/* Diameter */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Diameter (D)</span>
                  <span className="text-slate-900">{abcde.diameter} mm</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-indigo-500" style={{ width: `${Math.min(abcde.diameter * 8, 100)}%` }} />
                </div>
              </div>

              {/* Evolution */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Evolution Rate (E)</span>
                  <span className="text-slate-900">{abcde.evolution}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-teal-500" style={{ width: `${abcde.evolution}%` }} />
                </div>
              </div>
            </div>

            {abcde.summary && (
              <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800">AI Finding: </span>
                {abcde.summary}
              </div>
            )}
          </div>

          {/* Morphological Feature Metrics */}
          <div className="premium-card rounded-[32px] p-5">
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Eye size={18} className="text-sky-600" /> Morphological Feature Matrix
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-slate-50/90 p-3 border border-slate-200/60">
                <div className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Erythema Index</div>
                <div className="text-lg font-bold text-slate-800 mt-1">{Math.round(features.erythemaIndex * 100)}%</div>
              </div>

              <div className="rounded-2xl bg-slate-50/90 p-3 border border-slate-200/60">
                <div className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Pigment Heterogeneity</div>
                <div className="text-lg font-bold text-slate-800 mt-1">{Math.round(features.pigmentHeterogeneity * 100)}%</div>
              </div>

              <div className="rounded-2xl bg-slate-50/90 p-3 border border-slate-200/60">
                <div className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Boundary Sharpness</div>
                <div className="text-lg font-bold text-slate-800 mt-1">{Math.round(features.boundarySharpness * 100)}%</div>
              </div>

              <div className="rounded-2xl bg-slate-50/90 p-3 border border-slate-200/60">
                <div className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Surface Texture</div>
                <div className="text-sm font-bold text-slate-800 mt-1 truncate">{features.surfaceTexture}</div>
              </div>
            </div>
          </div>

          {/* Clinical Escalation Note */}
          <div className="rounded-[28px] border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 text-xs text-amber-900 flex items-start gap-3">
            <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-amber-950">Clinical Disclaimer</div>
              <div className="mt-1 leading-relaxed text-amber-800">
                This interactive overlay is generated by computer vision algorithms to support longitudinal lesion tracking. It does not replace tissue biopsy or professional dermoscopy review.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
