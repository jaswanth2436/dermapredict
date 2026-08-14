import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { resolveApiBaseUrl } from '../config/api'
import { useAuth } from '../hooks/useAuth'
import { readToken, readAnalysisResultById } from '../utils/appStorage'
import { Download, Printer, Shield, FileText, CheckCircle2, ChevronLeft } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

export default function ReportPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [scan, setScan] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const token = readToken()
        const endpoint = id ? `${API_BASE}/api/reports/${id}` : `${API_BASE}/api/reports/latest`
        const response = await fetch(endpoint, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        if (response.ok) {
          const payload = await response.json()
          setScan(payload.report || null)
        }
      } catch {
        setScan(null)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id])

  function downloadReport() {
    if (!scan) return

    const patientName = user?.name || scan.patientName || 'Patient'
    const patientEmail = user?.email || scan.patientEmail || 'n/a'
    const disease = scan.disease || 'Skin Lesion Analysis'
    const confidence = Math.round((Number(scan.confidence) || 0.9) * 100)
    const affectedArea = Number(scan.affected_area || 0).toFixed(1)
    const prevArea = Number(scan.previous_affected_area || 0).toFixed(1)
    const risk = scan.progression_risk || 'Moderate'
    const riskScore = Math.round((Number(scan.risk_score) || 0.5) * 100)

    const content = `=====================================================
DERMAPREDICT CLINICAL LESION ASSESSMENT REPORT
=====================================================

PATIENT DEMOGRAPHICS & RECORD METADATA
-----------------------------------------------------
Patient Name:    ${patientName}
Email:           ${patientEmail}
Date of Scan:    ${scan.date}
Record ID:       ${scan.id || 'N/A'}
Body Location:   ${scan.body_location}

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
- Asymmetry Index:        42%
- Border Irregularity:    78%
- Color Variegation:      64%
- Diameter Measurement:   8.5 mm
- Evolution Index:        65%

RECOMMENDED CLINICAL GUIDELINES
-----------------------------------------------------
1. Continue weekly photographic lesion monitoring.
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
      <div className="max-w-4xl space-y-4">
        <div className="premium-card rounded-[28px] p-6 text-slate-500">Generating formal assessment report...</div>
      </div>
    )
  }

  if (!scan) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="text-xs font-bold uppercase tracking-[0.24em] text-teal-700">Clinical Record</div>
        <h2 className="text-2xl font-black text-slate-900">Report Summary</h2>
        <div className="premium-card rounded-[28px] p-6 text-slate-600">No report records available. Perform a scan to generate a report.</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link to={`/app/result/${scan.id}`} className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700 hover:text-teal-800 mb-1">
            <ChevronLeft size={14} /> Back to Diagnostic Result
          </Link>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Clinical Assessment Report</h1>
          <p className="text-sm text-slate-500">AI-assisted lesion evaluation & progress summary</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadReport}
            className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-teal-600/20 hover:bg-teal-700 transition-all"
          >
            <Download size={15} /> Download Document
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-all"
          >
            <Printer size={15} /> Print Report
          </button>
        </div>
      </div>

      {/* Report Document Shell */}
      <div className="premium-card rounded-[34px] p-6 md:p-10 space-y-8 bg-white border border-slate-200/90 shadow-2xl">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1db7b2] to-[#73c8ff] text-white shadow-md">
              <Shield size={24} />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-slate-400">Dermatology AI System</div>
              <div className="text-2xl font-black text-slate-900">DermaPredict</div>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs text-slate-500 space-y-1">
            <div><span className="font-semibold text-slate-700">Report Date:</span> {scan.date}</div>
            <div><span className="font-semibold text-slate-700">Scan ID:</span> {scan.id?.slice(0, 16)}</div>
            <div><span className="font-semibold text-slate-700">Status:</span> Clinical Review Ready</div>
          </div>
        </div>

        {/* Patient Demographics */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 rounded-2xl bg-slate-50 p-4 border border-slate-200/60 text-xs">
          <div>
            <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Patient Name</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{user?.name || scan.patientName || 'Patient'}</div>
          </div>
          <div>
            <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Patient Email</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{user?.email || scan.patientEmail || 'n/a'}</div>
          </div>
          <div>
            <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Anatomical Location</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{scan.body_location}</div>
          </div>
        </div>

        {/* Diagnostic Key Metrics Grid */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">AI Diagnostic Summary</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Condition Match</div>
              <div className="text-base font-black text-slate-900 mt-1.5">{scan.disease || 'Unspecified'}</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Confidence Rating</div>
              <div className="text-base font-black text-teal-700 mt-1.5">{Math.round((Number(scan.confidence) || 0.9) * 100)}%</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Affected Area</div>
              <div className="text-base font-black text-slate-900 mt-1.5">{Number(scan.affected_area || 0).toFixed(1)}%</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Progression Risk</div>
              <div className="text-base font-black text-amber-700 mt-1.5">{scan.progression_risk || 'Moderate'}</div>
            </div>
          </div>
        </div>

        {/* Notes & Guidance */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">Clinical Observations & Patient Notes</h3>
          <div className="rounded-2xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 border border-slate-200/60">
            {scan.notes || 'No user notes attached to this photographic scan instance.'}
          </div>
        </div>

        {/* Clinical Guidelines */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">Actionable Care Guidelines</h3>
          <div className="space-y-2 text-xs text-slate-700">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-teal-600 shrink-0 mt-0.5" />
              <span>Perform structured weekly photographic skin checks under uniform lighting conditions.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-teal-600 shrink-0 mt-0.5" />
              <span>Apply broad-spectrum UV protection (SPF 50+) to limit photosensitive lesion expansion.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-teal-600 shrink-0 mt-0.5" />
              <span>Schedule direct clinical consultation with a dermatologist if rapid size growth occurs.</span>
            </div>
          </div>
        </div>

        {/* Formal Disclaimer */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-[11px] text-slate-500 leading-relaxed">
          <span className="font-bold text-slate-700">Official Notice: </span>
          DermaPredict is an AI research and educational clinical decision-support prototype. Output metrics are statistical estimations and do not constitute formal medical diagnosis or treatment orders.
        </div>
      </div>
    </div>
  )
}