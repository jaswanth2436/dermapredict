import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { resolveApiBaseUrl } from '../config/api'
import { readToken, readScanHistory } from '../utils/appStorage'
import { ArrowUpRight, ArrowDownRight, Activity, Calendar, ShieldCheck, ArrowRight } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

export default function Compare() {
  const [scans, setScans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const token = readToken()
        const response = await fetch(`${API_BASE}/api/scans`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })

        let list: any[] = []
        if (response.ok) {
          const payload = await response.json()
          list = payload.scans || []
        }

        if (list.length === 0) {
          const cached = readScanHistory()
          list = cached.map((c) => ({
            id: c.id,
            date: c.date,
            disease: c.disease,
            body_location: c.bodyLocation,
            affected_area: c.affectedArea,
            image_url: c.imageUrl,
            progression_risk: c.progressionRisk,
            risk_score: c.riskScore
          }))
        }

        setScans(list)
        if (list.length > 0) {
          const first = list[list.length - 2] ?? list[0]
          const second = list[list.length - 1] ?? list[0]
          setA(first.id)
          setB(second.id)
        }
      } catch {
        const cached = readScanHistory()
        setScans(
          cached.map((c) => ({
            id: c.id,
            date: c.date,
            disease: c.disease,
            body_location: c.bodyLocation,
            affected_area: c.affectedArea,
            image_url: c.imageUrl,
            progression_risk: c.progressionRisk,
            risk_score: c.riskScore
          }))
        )
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const [a, setA] = useState('')
  const [b, setB] = useState('')

  const sA = useMemo(() => scans.find((s) => s.id === a) || scans[0], [a, scans])
  const sB = useMemo(() => scans.find((s) => s.id === b) || scans[scans.length - 1] || scans[0], [b, scans])

  if (loading) {
    return (
      <div className="max-w-4xl space-y-4">
        <div className="premium-card rounded-[28px] p-6 text-slate-500">Loading scan history comparison...</div>
      </div>
    )
  }

  if (!scans.length || !sA || !sB) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="text-xs font-bold uppercase tracking-[0.24em] text-teal-700">Longitudinal Analysis</div>
        <h2 className="text-2xl font-black text-slate-900">Compare Scans</h2>
        <div className="premium-card rounded-[28px] p-6 text-slate-600 space-y-3">
          <p>No scan history is available yet for comparison.</p>
          <Link to="/app/new-scan" className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow-md">
            Perform First Scan →
          </Link>
        </div>
      </div>
    )
  }

  const beforeArea = Number(sA.affected_area || 0)
  const afterArea = Number(sB.affected_area || 0)
  const change = afterArea - beforeArea

  const beforeRisk = Number(sA.risk_score || 0.5)
  const afterRisk = Number(sB.risk_score || 0.5)
  const riskDelta = Number(((afterRisk - beforeRisk) * 100).toFixed(1))

  return (
    <div className="max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.24em] text-teal-700">Longitudinal Lesion Tracking</div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">Side-by-Side Comparison</h1>
        </div>
      </div>

      {/* Side-by-Side Selector Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Baseline / Scan A */}
        <div className="premium-card rounded-[32px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Baseline Scan (Before)</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{sA.date}</span>
          </div>

          <select
            value={a}
            onChange={(e) => setA(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-sm focus:border-teal-400 outline-none"
          >
            {scans.map((s) => (
              <option key={s.id} value={s.id}>
                {s.date} — {s.disease} ({s.body_location})
              </option>
            ))}
          </select>

          <div className="overflow-hidden rounded-[24px] bg-slate-950 h-64 sm:h-72 flex items-center justify-center shadow-lg relative group">
            <img src={sA.image_url || '/assets/sample4.jpg'} alt="Baseline scan" className="h-full w-full object-cover" />
            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white">
              {sA.disease}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/60">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Affected Area</div>
              <div className="text-xl font-black text-slate-800 mt-1">{beforeArea.toFixed(1)}%</div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/60">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Risk Level</div>
              <div className="text-sm font-bold text-slate-800 mt-1">{sA.progression_risk || 'Moderate'}</div>
            </div>
          </div>
        </div>

        {/* Current / Scan B */}
        <div className="premium-card rounded-[32px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Follow-up Scan (After)</span>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 border border-teal-100">{sB.date}</span>
          </div>

          <select
            value={b}
            onChange={(e) => setB(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-sm focus:border-teal-400 outline-none"
          >
            {scans.map((s) => (
              <option key={s.id} value={s.id}>
                {s.date} — {s.disease} ({s.body_location})
              </option>
            ))}
          </select>

          <div className="overflow-hidden rounded-[24px] bg-slate-950 h-64 sm:h-72 flex items-center justify-center shadow-lg relative group">
            <img src={sB.image_url || '/assets/sample4.jpg'} alt="Followup scan" className="h-full w-full object-cover" />
            <div className="absolute top-3 left-3 bg-teal-600/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white">
              {sB.disease}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/60">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Affected Area</div>
              <div className="text-xl font-black text-slate-800 mt-1">{afterArea.toFixed(1)}%</div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/60">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Risk Level</div>
              <div className="text-sm font-bold text-slate-800 mt-1">{sB.progression_risk || 'Moderate'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Delta Summary Card */}
      <div className="premium-card rounded-[32px] p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Activity size={20} className="text-teal-600" /> Longitudinal Trend & Progression Summary
        </h3>

        <div className="grid md:grid-cols-3 gap-4 text-xs">
          {/* Time Interval */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/60">
            <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
              <Calendar size={13} /> Time Window
            </div>
            <div className="text-base font-bold text-slate-800 mt-2">
              {sA.date} <ArrowRight size={14} className="inline text-slate-400 mx-1" /> {sB.date}
            </div>
          </div>

          {/* Area Delta */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/60">
            <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Area Change</div>
            <div className="text-base font-bold text-slate-800 mt-2 flex items-center gap-1">
              {change > 0 ? (
                <span className="text-amber-600 flex items-center">+ {change.toFixed(1)}% <ArrowUpRight size={16} /></span>
              ) : change < 0 ? (
                <span className="text-emerald-600 flex items-center">{change.toFixed(1)}% <ArrowDownRight size={16} /></span>
              ) : (
                <span>No change (0.0%)</span>
              )}
            </div>
          </div>

          {/* Risk Score Delta */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/60">
            <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Risk Score Shift</div>
            <div className="text-base font-bold text-slate-800 mt-2 flex items-center gap-1">
              {riskDelta > 0 ? (
                <span className="text-amber-600 flex items-center">+ {riskDelta} pts <ArrowUpRight size={16} /></span>
              ) : riskDelta < 0 ? (
                <span className="text-emerald-600 flex items-center">{riskDelta} pts <ArrowDownRight size={16} /></span>
              ) : (
                <span>Stable (0.0 pts)</span>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-teal-100 bg-teal-50/60 p-4 text-xs text-teal-900 leading-relaxed">
          <span className="font-bold">Clinical Progression Insight: </span>
          {change > 0
            ? 'The overall lesion surface area has expanded slightly across the monitored timeline. Continue scheduled weekly photo reviews.'
            : change < 0
              ? 'Lesion surface area demonstrates positive regression and stability over the monitoring interval.'
              : 'Lesion boundary parameters remain stable with no acute change detected.'}
        </div>
      </div>
    </div>
  )
}