import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { useAuth } from '../hooks/useAuth'
import { readToken, readAnalysisResultById, readScanHistory } from '../utils/appStorage'
import { normalizeSkinScan } from '../utils/scanHelper'
import { SkinScan } from '../types'
import { Download, Printer, Shield, CheckCircle2, ChevronLeft, AlertTriangle, FileText, Camera } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

export default function ReportPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [scan, setScan] = useState<SkinScan | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (isStaticDeployment() || !API_BASE) {
        const history = readScanHistory()
        const target = id && id !== 'latest' ? (history.find((s) => s.id === id) || null) : (history[0] || null)
        setScan(target ? normalizeSkinScan(target) : null)
        setLoading(false)
        return
      }

      try {
        const token = readToken()
        const endpoint = id && id !== 'latest' ? `${API_BASE}/api/reports/${id}` : `${API_BASE}/api/reports/latest`
        const response = await fetch(endpoint, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        if (response.ok) {
          const payload = await response.json()
          setScan(payload.report ? normalizeSkinScan(payload.report) : null)
        } else {
          const history = readScanHistory()
          const target = id && id !== 'latest' ? (history.find((s) => s.id === id) || null) : (history[0] || null)
          setScan(target ? normalizeSkinScan(target) : null)
        }
      } catch {
        const history = readScanHistory()
        const target = id && id !== 'latest' ? (history.find((s) => s.id === id) || null) : (history[0] || null)
        setScan(target ? normalizeSkinScan(target) : null)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id, user])

  function downloadReport() {
    if (!scan) return

    const patientName = user?.name || scan.patientName || 'Patient'
    const patientEmail = user?.email || scan.patientEmail || 'n/a'
    const disease = scan.disease || 'Skin Lesion Analysis'
    const confidence = Math.round((Number(scan.confidence) || 0.9) * 100)
    const affectedArea = Number(scan.affectedArea || 0).toFixed(1)
    const prevArea = Number(scan.previousAffectedArea || 0).toFixed(1)
    const risk = scan.progressionRisk || 'Moderate'
    const riskScore = Math.round((Number(scan.riskScore) || 0.5) * 100)

    const asy = scan.abcde?.asymmetry ?? Math.min(100, Math.max(15, Math.round(Number(scan.riskScore || 0.5) * 65 + 15)))
    const bor = scan.abcde?.border ?? Math.min(100, Math.max(20, Math.round(Number(scan.riskScore || 0.5) * 70 + 20)))
    const col = scan.abcde?.color ?? Math.min(100, Math.max(15, Math.round(Number(scan.riskScore || 0.5) * 68 + 18)))
    const dia = scan.abcde?.diameter ?? Number((Math.min(20, Math.max(3, Number(scan.affectedArea || 0) * 0.8 + 4))).toFixed(1))
    const evo = scan.abcde?.evolution ?? Math.min(100, Math.max(10, Math.round(Number(scan.riskScore || 0.5) * 60 + 20)))

    const content = `=====================================================
DERMAPREDICT CLINICAL LESION ASSESSMENT REPORT
=====================================================

PATIENT DEMOGRAPHICS & RECORD METADATA
-----------------------------------------------------
Patient Name:    ${patientName}
Email:           ${patientEmail}
Date of Scan:    ${scan.date}
Record ID:       ${scan.id || 'N/A'}
Body Location:   ${scan.bodyLocation}

AI DIAGNOSTIC FINDINGS
-----------------------------------------------------
Primary Diagnostic Match: ${disease}
Confidence Rating:        ${confidence}%
Affected Lesion Area:     ${affectedArea}%
Baseline Lesion Area:     ${prevArea}%
Progression Risk Tier:    ${risk}
Risk Score Rating:        ${riskScore} / 100

ABCDE MORPHOLOGY METRICS (ESTIMATED)
-----------------------------------------------------
- Asymmetry Index:        ${asy}%
- Border Irregularity:    ${bor}%
- Color Variegation:      ${col}%
- Diameter Measurement:   ${dia} mm
- Evolution Index:        ${evo}%

RECOMMENDED CLINICAL GUIDELINES
-----------------------------------------------------
1. Continue periodic photographic lesion monitoring.
2. Apply broad-spectrum SPF 50+ sunscreen daily on exposed regions.
3. Consult a board-certified dermatologist if rapid size expansion occurs.

-----------------------------------------------------
DISCLAIMER: This document contains AI-assisted diagnostic estimations
intended strictly for research and educational purposes.
Generated on ${new Date().toISOString().slice(0, 10)}.
=====================================================
`

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `DermaPredict-Report-${scan.id || 'scan'}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="max-w-4xl flex items-center justify-center min-h-[40vh]">
        <div className="text-sm animate-pulse" style={{ color: 'var(--text-muted)' }}>Generating assessment report...</div>
      </div>
    )
  }

  if (!scan) {
    return (
      <div className="max-w-3xl space-y-4 animate-fade-in-up">
        <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>Clinical Record</div>
        <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Report Summary</h2>
        <div className="premium-card rounded-3xl p-8 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl mx-auto" style={{ background: 'var(--teal-dim)', color: 'var(--teal)' }}>
            <FileText size={32} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>No Clinical Reports Available</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Complete a baseline skin scan to generate a comprehensive AI lesion assessment report and morphology metrics.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/app/new-scan" className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-extrabold premium-button shadow-lg">
              <Camera size={16} /> Take Baseline Scan
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link to={`/app/result/${scan.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--teal)' }}>
            <ChevronLeft size={14} /> Back to Diagnostic Result
          </Link>
          <h1 className="text-3xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Clinical Assessment Report
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            AI-assisted lesion evaluation & progression summary
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadReport}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold premium-button transition-all"
            style={{ color: '#060c1a' }}
          >
            <Download size={15} /> Download Document
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-secondary)'
            }}
          >
            <Printer size={15} /> Print Report
          </button>
        </div>
      </div>

      {/* Report Document Shell */}
      <div className="premium-card rounded-3xl p-6 md:p-10 space-y-8">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-6 gap-4" style={{ borderColor: 'var(--glass-border)' }}>
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md"
              style={{ background: 'linear-gradient(135deg, var(--teal), var(--violet))' }}
            >
              <Shield size={24} />
            </div>
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.3em]" style={{ color: 'var(--teal)' }}>Dermatology AI System</div>
              <div className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>DermaPredict</div>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
            <div><span className="font-bold" style={{ color: 'var(--text-primary)' }}>Report Date:</span> {scan.date}</div>
            <div><span className="font-bold" style={{ color: 'var(--text-primary)' }}>Scan ID:</span> {scan.id?.slice(0, 16)}</div>
            <div><span className="font-bold" style={{ color: 'var(--teal)' }}>Status:</span> Clinical Review Ready</div>
          </div>
        </div>

        {/* Patient Demographics */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 rounded-2xl p-4 text-xs" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
          <div>
            <div className="font-bold uppercase tracking-wider text-[9px]" style={{ color: 'var(--text-muted)' }}>Patient Name</div>
            <div className="text-sm font-bold mt-1" style={{ color: 'var(--text-primary)' }}>{user?.name || (scan as any).patientName || 'Patient'}</div>
          </div>
          <div>
            <div className="font-bold uppercase tracking-wider text-[9px]" style={{ color: 'var(--text-muted)' }}>Patient Email</div>
            <div className="text-sm font-bold mt-1 truncate" style={{ color: 'var(--text-primary)' }}>{user?.email || (scan as any).patientEmail || 'n/a'}</div>
          </div>
          <div>
            <div className="font-bold uppercase tracking-wider text-[9px]" style={{ color: 'var(--text-muted)' }}>Anatomical Location</div>
            <div className="text-sm font-bold mt-1" style={{ color: 'var(--text-primary)' }}>{scan.bodyLocation}</div>
          </div>
        </div>

        {/* Diagnostic Key Metrics Grid */}
        <div className="space-y-4">
          <h3 className="text-base font-bold pb-2 border-b" style={{ color: 'var(--text-primary)', borderColor: 'var(--glass-border)' }}>
            AI Diagnostic Summary
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
              <div className="font-bold uppercase tracking-wider text-[9px]" style={{ color: 'var(--text-muted)' }}>Condition Match</div>
              <div className="text-base font-black mt-1.5" style={{ color: 'var(--text-primary)' }}>{scan.disease || 'Unspecified'}</div>
            </div>

            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
              <div className="font-bold uppercase tracking-wider text-[9px]" style={{ color: 'var(--text-muted)' }}>Confidence Rating</div>
              <div className="text-base font-black mt-1.5" style={{ color: 'var(--teal)' }}>{Math.round((Number(scan.confidence) || 0.9) * 100)}%</div>
            </div>

            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
              <div className="font-bold uppercase tracking-wider text-[9px]" style={{ color: 'var(--text-muted)' }}>Affected Area</div>
              <div className="text-base font-black mt-1.5" style={{ color: 'var(--text-primary)' }}>{Number(scan.affectedArea || 0).toFixed(1)}%</div>
            </div>

            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
              <div className="font-bold uppercase tracking-wider text-[9px]" style={{ color: 'var(--text-muted)' }}>Progression Risk</div>
              <div className="text-base font-black mt-1.5" style={{ color: 'var(--amber)' }}>{scan.progressionRisk || 'Moderate'}</div>
            </div>
          </div>
        </div>

        {/* Notes & Guidance */}
        <div className="space-y-3">
          <h3 className="text-base font-bold pb-2 border-b" style={{ color: 'var(--text-primary)', borderColor: 'var(--glass-border)' }}>
            Clinical Observations & Patient Notes
          </h3>
          <div className="rounded-2xl p-4 text-xs leading-relaxed" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
            {scan.notes || 'No user notes attached to this photographic scan instance.'}
          </div>
        </div>

        {/* Clinical Guidelines */}
        <div className="space-y-3">
          <h3 className="text-base font-bold pb-2 border-b" style={{ color: 'var(--text-primary)', borderColor: 'var(--glass-border)' }}>
            Actionable Care Guidelines
          </h3>
          <div className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--teal)' }} />
              <span>Perform structured weekly photographic skin checks under uniform lighting conditions.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--teal)' }} />
              <span>Apply broad-spectrum UV protection (SPF 50+) to limit photosensitive lesion expansion.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--teal)' }} />
              <span>Schedule direct clinical consultation with a dermatologist if rapid size growth occurs.</span>
            </div>
          </div>
        </div>

        {/* Formal Disclaimer */}
        <div className="rounded-2xl p-4 text-[11px] leading-relaxed" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
          <span className="font-bold" style={{ color: 'var(--text-primary)' }}>Official Notice: </span>
          DermaPredict is an AI research and educational clinical decision-support prototype. Output metrics are statistical estimations and do not constitute formal medical diagnosis or treatment orders.
        </div>
      </div>
    </div>
  )
}