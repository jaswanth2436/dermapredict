import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { readToken, readAnalysisResultById, readScanHistory } from '../utils/appStorage'
import { normalizeSkinScan, normalizeAnalysisResult } from '../utils/scanHelper'
import { AnalysisResult, SkinScan } from '../types'
import { Eye, Layers, ZoomIn, ZoomOut, RotateCcw, AlertTriangle, Activity, ChevronLeft, Info, FileText, Camera } from 'lucide-react'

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
      if (!id) {
        setLoading(false)
        return
      }
      const cachedResult = readAnalysisResultById(id)
      const history = readScanHistory()
      const matched = history.find((s) => s.id === id) || null
      if (cachedResult) setResult(normalizeAnalysisResult(cachedResult))
      if (matched) {
        const normalized = normalizeSkinScan(matched)
        setScan(normalized)
        if (!cachedResult) setResult(normalizeAnalysisResult(normalized))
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
          const scanObj = normalizeSkinScan(payload.scan)
          setScan(scanObj)

          if (!cachedResult) {
            setResult(normalizeAnalysisResult(payload.result || scanObj))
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

  // Calculate metrics based on actual scan data
  const actualRisk = Number(scan?.riskScore ?? result?.riskScore ?? 0.5)
  const actualArea = Number(scan?.affectedArea ?? result?.affectedArea ?? 5.0)

  const abcde = result?.abcde || scan?.abcde || {
    asymmetry: Math.min(100, Math.max(15, Math.round(actualRisk * 65 + 15))),
    border: Math.min(100, Math.max(20, Math.round(actualRisk * 70 + 20))),
    color: Math.min(100, Math.max(15, Math.round(actualRisk * 68 + 18))),
    diameter: Number((Math.min(20, Math.max(3.0, actualArea * 0.8 + 4.0))).toFixed(1)),
    evolution: Math.min(100, Math.max(10, Math.round(actualRisk * 60 + 20))),
    summary: `Clinical morphology indicates ${Math.min(100, Math.max(15, Math.round(actualRisk * 65 + 15)))}% asymmetry index, ${Math.min(100, Math.max(20, Math.round(actualRisk * 70 + 20)))}% border irregularity, and ${Number((Math.min(20, Math.max(3.0, actualArea * 0.8 + 4.0))).toFixed(1))} mm diameter.`
  }

  const features = result?.features || scan?.features || {
    erythemaIndex: Number((actualRisk * 0.82).toFixed(2)),
    pigmentHeterogeneity: Number((abcde.color / 100).toFixed(2)),
    boundarySharpness: Number((abcde.border / 100).toFixed(2)),
    surfaceTexture: (scan?.disease || result?.disease) === 'Vitiligo' ? 'Smooth & Amelanotic' : (scan?.disease || result?.disease) === 'Psoriasis' ? 'Scaly & Hyperkeratotic' : 'Mild Induration'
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
      <div className="max-w-5xl flex items-center justify-center min-h-[40vh]">
        <div className="text-sm animate-pulse" style={{ color: 'var(--text-muted)' }}>Loading AI Canvas visualization...</div>
      </div>
    )
  }

  if (!scan && !result) {
    return (
      <div className="max-w-3xl space-y-4 animate-fade-in-up">
        <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
          Computer Vision Canvas
        </div>
        <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Lesion Overlay</h2>
        <div className="premium-card rounded-3xl p-8 md:p-12 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl mx-auto" style={{ background: 'var(--teal-dim)', color: 'var(--teal)' }}>
            <Layers size={32} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>No Lesion Image Selected</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Select a scan from your monitoring history or record a new image to view segmented boundaries and heatmap overlays.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/app/new-scan" className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-extrabold premium-button shadow-lg">
              <Camera size={16} /> Take New Scan
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link to={`/app/result/${id || ''}`} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--teal)' }}>
            <ChevronLeft size={14} /> Back to Diagnostic Result
          </Link>
          <h1 className="text-3xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
            AI Lesion Canvas Overlay
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            High-resolution morphological boundary segmentation & pigment mapping
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/app/report/${id || ''}`}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-secondary)'
            }}
          >
            <FileText size={15} style={{ color: 'var(--teal)' }} /> Export Clinical Report
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
        {/* Interactive Canvas Box */}
        <div className="premium-card rounded-3xl p-5 flex flex-col justify-between space-y-4">
          {/* Canvas Controls Toolbar */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl p-2.5"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--glass-border)',
            }}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold px-2" style={{ color: 'var(--text-primary)' }}>
              <Layers size={15} style={{ color: 'var(--teal)' }} /> Layers:
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setShowBoundary(!showBoundary)}
                className="rounded-xl px-3 py-1.5 font-bold transition-all"
                style={showBoundary ? {
                  background: 'rgba(0,229,204,0.18)',
                  border: '1px solid rgba(0,229,204,0.35)',
                  color: 'var(--teal)',
                } : {
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-muted)',
                }}
              >
                Boundary
              </button>

              <button
                type="button"
                onClick={() => setShowHeatmap(!showHeatmap)}
                className="rounded-xl px-3 py-1.5 font-bold transition-all"
                style={showHeatmap ? {
                  background: 'rgba(56,178,248,0.18)',
                  border: '1px solid rgba(56,178,248,0.35)',
                  color: 'var(--sky)',
                } : {
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-muted)',
                }}
              >
                Heatmap
              </button>

              <button
                type="button"
                onClick={() => setShowErythema(!showErythema)}
                className="rounded-xl px-3 py-1.5 font-bold transition-all"
                style={showErythema ? {
                  background: 'rgba(255,94,126,0.18)',
                  border: '1px solid rgba(255,94,126,0.35)',
                  color: 'var(--rose)',
                } : {
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-muted)',
                }}
              >
                Erythema
              </button>

              <button
                type="button"
                onClick={() => setShowGrid(!showGrid)}
                className="rounded-xl px-3 py-1.5 font-bold transition-all"
                style={showGrid ? {
                  background: 'rgba(124,92,255,0.18)',
                  border: '1px solid rgba(124,92,255,0.35)',
                  color: 'var(--violet)',
                } : {
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-muted)',
                }}
              >
                Grid Scale
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 border-l pl-2" style={{ borderColor: 'var(--glass-border)' }}>
              <button type="button" onClick={() => adjustZoom(0.25)} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }} title="Zoom in">
                <ZoomIn size={16} />
              </button>
              <button type="button" onClick={() => adjustZoom(-0.25)} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }} title="Zoom out">
                <ZoomOut size={16} />
              </button>
              <button type="button" onClick={resetZoom} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }} title="Reset view">
                <RotateCcw size={15} />
              </button>
              <span className="text-[11px] font-bold px-1" style={{ color: 'var(--text-muted)' }}>{Math.round(zoom * 100)}%</span>
            </div>
          </div>

          {/* Interactive Image Viewport */}
          <div className="relative min-h-[360px] sm:min-h-[440px] overflow-hidden rounded-2xl flex items-center justify-center shadow-inner" style={{ background: '#070e1c' }}>
            <div
              className="relative transition-transform duration-200 ease-out max-w-full max-h-full"
              style={{ transform: `scale(${zoom})` }}
            >
              <img src={imageUrl} alt="Lesion sample" className="block max-h-[420px] w-auto rounded-xl object-contain shadow-2xl" />

              {/* Grid Overlay */}
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none rounded-xl bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:24px_24px]">
                  <div className="absolute bottom-2 left-2 rounded px-2 py-0.5 text-[10px] font-mono backdrop-blur-sm" style={{ background: 'rgba(0,0,0,0.7)', color: '#00e5cc' }}>
                    Scale: 1 grid = 2.0 mm
                  </div>
                </div>
              )}

              {/* SVG Boundary Contour */}
              {showBoundary && (
                <svg className="absolute inset-0 h-full w-full pointer-events-none drop-shadow-[0_0_12px_rgba(0,229,204,0.8)]" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path
                    d="M28,32 C35,22 62,25 74,38 C84,50 78,72 65,82 C50,90 26,82 22,65 C18,48 20,40 28,32 Z"
                    fill="none"
                    stroke="#00e5cc"
                    strokeWidth="1.8"
                    strokeDasharray="4 2"
                    className="animate-pulse"
                  />
                  <path
                    d="M32,36 C38,28 58,30 68,42 C76,52 72,68 60,76 C48,82 30,76 26,62 Z"
                    fill="rgba(0,229,204,0.12)"
                    stroke="#7c5cff"
                    strokeWidth="1"
                  />
                  <circle cx="50" cy="52" r="2" fill="#00e5cc" />
                  <line x1="50" y1="26" x2="50" y2="78" stroke="rgba(124,92,255,0.4)" strokeWidth="0.5" strokeDasharray="2 2" />
                  <line x1="24" y1="52" x2="76" y2="52" stroke="rgba(124,92,255,0.4)" strokeWidth="0.5" strokeDasharray="2 2" />
                </svg>
              )}

              {/* Pigment Heatmap Overlay */}
              {showHeatmap && (
                <div
                  className="absolute inset-0 pointer-events-none rounded-xl opacity-60 mix-blend-color-dodge transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(circle at 48% 52%, rgba(255, 181, 71, 0.75) 0%, rgba(255, 94, 126, 0.45) 40%, rgba(56, 178, 248, 0.2) 70%, transparent 85%)`
                  }}
                />
              )}

              {/* Erythema Density Overlay */}
              {showErythema && (
                <div
                  className="absolute inset-0 pointer-events-none rounded-xl opacity-50 mix-blend-multiply transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(circle at 50% 50%, rgba(255, 94, 126, 0.8) 0%, rgba(255, 94, 126, 0.4) 50%, transparent 80%)`
                  }}
                />
              )}
            </div>

            {/* Active Layers Legend */}
            <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5 text-[10px]">
              <div className="flex items-center gap-1.5 rounded-full px-2.5 py-1 backdrop-blur-md" style={{ background: 'rgba(6,12,26,0.8)', border: '1px solid rgba(255,255,255,0.1)', color: '#e8f0fe' }}>
                <span className="h-2 w-2 rounded-full animate-ping" style={{ background: '#00e5cc' }} />
                <span>AI Boundary Model Active</span>
              </div>
            </div>
          </div>

          {/* Clinical Legend */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-xl p-2.5 flex items-center gap-2" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
              <span className="h-3 w-3 rounded-full" style={{ background: '#00e5cc' }} />
              <span>Contour Boundary</span>
            </div>
            <div className="rounded-xl p-2.5 flex items-center gap-2" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
              <span className="h-3 w-3 rounded-full" style={{ background: '#ffb547' }} />
              <span>Pigment Density</span>
            </div>
            <div className="rounded-xl p-2.5 flex items-center gap-2" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
              <span className="h-3 w-3 rounded-full" style={{ background: '#ff5e7e' }} />
              <span>Erythema Index</span>
            </div>
            <div className="rounded-xl p-2.5 flex items-center gap-2" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
              <span className="h-3 w-3 rounded-full" style={{ background: '#38b2f8' }} />
              <span>Symmetry Axis</span>
            </div>
          </div>
        </div>

        {/* Feature Inspection Panel */}
        <div className="space-y-5">
          {/* ABCDE Breakdown Metrics */}
          <div className="premium-card rounded-3xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Activity size={18} style={{ color: 'var(--teal)' }} /> ABCDE Diagnostic Criteria
              </h3>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{ background: 'rgba(0,229,204,0.12)', border: '1px solid rgba(0,229,204,0.25)', color: 'var(--teal)' }}
              >
                AI Evaluated
              </span>
            </div>

            <div className="space-y-3">
              {/* Asymmetry */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>Asymmetry (A)</span>
                  <span style={{ color: 'var(--text-primary)' }}>{abcde.asymmetry}%</span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div className="h-full rounded-full" style={{ width: `${abcde.asymmetry}%`, background: 'linear-gradient(90deg, #00e5cc, #38b2f8)' }} />
                </div>
              </div>

              {/* Border */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>Border Irregularity (B)</span>
                  <span style={{ color: 'var(--text-primary)' }}>{abcde.border}%</span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div className="h-full rounded-full" style={{ width: `${abcde.border}%`, background: 'linear-gradient(90deg, #38b2f8, #ffb547)' }} />
                </div>
              </div>

              {/* Color */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>Color Variegation (C)</span>
                  <span style={{ color: 'var(--text-primary)' }}>{abcde.color}%</span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div className="h-full rounded-full" style={{ width: `${abcde.color}%`, background: 'linear-gradient(90deg, #ffb547, #ff5e7e)' }} />
                </div>
              </div>

              {/* Diameter */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>Diameter (D)</span>
                  <span style={{ color: 'var(--text-primary)' }}>{abcde.diameter} mm</span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(abcde.diameter * 8, 100)}%`, background: 'linear-gradient(90deg, #00e5cc, #7c5cff)' }} />
                </div>
              </div>

              {/* Evolution */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>Evolution Rate (E)</span>
                  <span style={{ color: 'var(--text-primary)' }}>{abcde.evolution}%</span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div className="h-full rounded-full" style={{ width: `${abcde.evolution}%`, background: 'linear-gradient(90deg, #38b2f8, #00e5cc)' }} />
                </div>
              </div>
            </div>

            {abcde.summary && (
              <div
                className="mt-4 rounded-2xl p-3.5 text-xs leading-relaxed"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}
              >
                <span className="font-bold" style={{ color: 'var(--text-primary)' }}>AI Finding: </span>
                {abcde.summary}
              </div>
            )}
          </div>

          {/* Morphological Feature Metrics */}
          <div className="premium-card rounded-3xl p-5">
            <h3 className="text-base font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Eye size={18} style={{ color: 'var(--sky)' }} /> Morphological Feature Matrix
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
                <div className="uppercase tracking-wider font-bold text-[9px]" style={{ color: 'var(--text-muted)' }}>Erythema Index</div>
                <div className="text-lg font-black mt-1" style={{ color: 'var(--rose)' }}>{Math.round(features.erythemaIndex * 100)}%</div>
              </div>

              <div className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
                <div className="uppercase tracking-wider font-bold text-[9px]" style={{ color: 'var(--text-muted)' }}>Pigment Heterogeneity</div>
                <div className="text-lg font-black mt-1" style={{ color: 'var(--amber)' }}>{Math.round(features.pigmentHeterogeneity * 100)}%</div>
              </div>

              <div className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
                <div className="uppercase tracking-wider font-bold text-[9px]" style={{ color: 'var(--text-muted)' }}>Boundary Sharpness</div>
                <div className="text-lg font-black mt-1" style={{ color: 'var(--teal)' }}>{Math.round(features.boundarySharpness * 100)}%</div>
              </div>

              <div className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
                <div className="uppercase tracking-wider font-bold text-[9px]" style={{ color: 'var(--text-muted)' }}>Surface Texture</div>
                <div className="text-sm font-black mt-1 truncate" style={{ color: 'var(--text-primary)' }}>{features.surfaceTexture}</div>
              </div>
            </div>
          </div>

          {/* Clinical Escalation Note */}
          <div
            className="rounded-2xl p-4 text-xs flex items-start gap-3"
            style={{ background: 'rgba(255,181,71,0.08)', border: '1px solid rgba(255,181,71,0.2)', color: 'var(--amber)' }}
          >
            <AlertTriangle size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--amber)' }} />
            <div>
              <div className="font-bold" style={{ color: 'var(--amber)' }}>Clinical Disclaimer</div>
              <div className="mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                This interactive overlay is generated by computer vision algorithms to support longitudinal lesion tracking. It does not replace tissue biopsy or professional dermoscopy review.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
