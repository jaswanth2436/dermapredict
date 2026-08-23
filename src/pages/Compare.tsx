import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { readToken, readScanHistory } from '../utils/appStorage'
import { normalizeSkinScan } from '../utils/scanHelper'
import { SkinScan } from '../types'
import { ArrowUpRight, ArrowDownRight, Activity, Calendar, ArrowRight, Camera, GitCompare, Sparkles } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

export default function Compare() {
  const [scans, setScans] = useState<SkinScan[]>([])
  const [loading, setLoading] = useState(true)
  const [a, setA] = useState('')
  const [b, setB] = useState('')

  useEffect(() => {
    async function load() {
      if (isStaticDeployment() || !API_BASE) {
        const cached = readScanHistory()
        const list = cached.map(normalizeSkinScan)
        setScans(list)
        if (list.length > 0) {
          setA(list[list.length > 1 ? list.length - 2 : 0]?.id)
          setB(list[list.length - 1]?.id)
        }
        setLoading(false)
        return
      }

      try {
        const token = readToken()
        const response = await fetch(`${API_BASE}/api/scans`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })

        let list: SkinScan[] = []
        if (response.ok) {
          const payload = await response.json()
          const raw = Array.isArray(payload.scans) ? payload.scans : []
          list = raw.map(normalizeSkinScan)
        } else {
          const cached = readScanHistory()
          list = cached.map(normalizeSkinScan)
        }

        setScans(list)
        if (list.length > 0) {
          setA(list[list.length > 1 ? list.length - 2 : 0]?.id)
          setB(list[list.length - 1]?.id)
        }
      } catch {
        const cached = readScanHistory()
        const list = cached.map(normalizeSkinScan)
        setScans(list)
        if (list.length > 0) {
          setA(list[0]?.id)
          setB(list[list.length - 1]?.id)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const sA = useMemo(() => scans.find((s) => s.id === a) || scans[0], [a, scans])
  const sB = useMemo(() => scans.find((s) => s.id === b) || scans[scans.length - 1] || scans[0], [b, scans])

  if (loading) {
    return (
      <div className="max-w-4xl flex items-center justify-center min-h-[40vh]">
        <div className="text-sm animate-pulse" style={{ color: 'var(--text-muted)' }}>Loading comparison metrics...</div>
      </div>
    )
  }

  // Zero Scans View
  if (!scans.length || !sA || !sB) {
    return (
      <div className="max-w-3xl space-y-4 animate-fade-in-up">
        <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
          Longitudinal Analysis
        </div>
        <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Compare Scans</h2>
        <div className="premium-card rounded-3xl p-8 md:p-12 text-center space-y-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-3xl mx-auto"
            style={{ background: 'var(--teal-dim)', color: 'var(--teal)' }}
          >
            <GitCompare size={32} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              No Scans Available for Comparison
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Side-by-side progression analysis compares historical baseline imagery against follow-up checkups. Start by taking your first baseline scan.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/app/new-scan"
              className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-extrabold premium-button shadow-lg"
            >
              <Camera size={16} /> Take Baseline Scan
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Single Scan View (needs 1 more for comparison)
  if (scans.length === 1) {
    return (
      <div className="max-w-4xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
            Longitudinal Tracking
          </div>
          <h1 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
            Side-by-Side Comparison
          </h1>
        </div>

        <div className="premium-card rounded-3xl p-8 text-center space-y-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl mx-auto"
            style={{ background: 'var(--violet-dim)', color: 'var(--violet)' }}
          >
            <GitCompare size={28} />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              1 Baseline Scan Recorded
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              You have 1 baseline scan on file ({sA.disease || 'Lesion'}, {sA.date}). Record a second follow-up scan to calculate surface delta % and generate progression overlays.
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/app/new-scan"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold premium-button"
            >
              <Camera size={14} /> Record Follow-Up Scan
            </Link>
            <Link
              to={`/app/result/${sA.id}`}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
              style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
            >
              View Baseline Result
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const beforeArea = Number(sA.affectedArea || 0)
  const afterArea = Number(sB.affectedArea || 0)
  const change = afterArea - beforeArea
  const beforeRisk = Number(sA.riskScore || 0.5)
  const afterRisk = Number(sB.riskScore || 0.5)
  const riskDelta = Number(((afterRisk - beforeRisk) * 100).toFixed(1))

  const selectStyle = {
    background: 'var(--glass-bg)',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-primary)',
    borderRadius: '12px',
    padding: '10px 14px',
    fontSize: '12px',
    fontWeight: '600',
    outline: 'none',
    width: '100%',
  }

  return (
    <div className="max-w-6xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header */}
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
          Longitudinal Lesion Tracking
        </div>
        <h1 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
          Side-by-Side Comparison
        </h1>
      </div>

      {/* Comparison Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Scan A — Baseline */}
        <div className="premium-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full"
              style={{ background: 'var(--teal-dim)', border: '1px solid var(--teal)', color: 'var(--teal)' }}>
              Scan A (Baseline)
            </span>
            <div className="text-xs flex items-center gap-1 font-semibold" style={{ color: 'var(--text-muted)' }}>
              <Calendar size={12} /> {sA.date}
            </div>
          </div>

          <select
            value={a}
            onChange={(e) => setA(e.target.value)}
            style={selectStyle}
          >
            {scans.map((s) => (
              <option key={s.id} value={s.id} style={{ background: '#0b1528', color: '#e2e8f0' }}>
                {s.date} — {s.disease} ({s.bodyLocation})
              </option>
            ))}
          </select>

          {/* Lesion visual */}
          <div className="relative aspect-video rounded-2xl overflow-hidden"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}>
            <img
              src={sA.imageUrl || '/assets/sample4.jpg'}
              alt={sA.disease}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/assets/sample4.jpg'
              }}
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md"
              style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}>
              {sA.bodyLocation}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
              <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Area</div>
              <div className="text-base font-black" style={{ color: 'var(--teal)' }}>{sA.affectedArea.toFixed(1)}%</div>
            </div>
            <div className="p-2.5 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
              <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Condition</div>
              <div className="text-xs font-bold truncate mt-0.5" style={{ color: 'var(--text-primary)' }}>{sA.disease?.split(' ')[0]}</div>
            </div>
            <div className="p-2.5 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
              <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Risk</div>
              <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--violet)' }}>{sA.progressionRisk}</div>
            </div>
          </div>
        </div>

        {/* Scan B — Follow-Up */}
        <div className="premium-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full"
              style={{ background: 'var(--violet-dim)', border: '1px solid var(--violet)', color: 'var(--violet)' }}>
              Scan B (Follow-Up)
            </span>
            <div className="text-xs flex items-center gap-1 font-semibold" style={{ color: 'var(--text-muted)' }}>
              <Calendar size={12} /> {sB.date}
            </div>
          </div>

          <select
            value={b}
            onChange={(e) => setB(e.target.value)}
            style={selectStyle}
          >
            {scans.map((s) => (
              <option key={s.id} value={s.id} style={{ background: '#0b1528', color: '#e2e8f0' }}>
                {s.date} — {s.disease} ({s.bodyLocation})
              </option>
            ))}
          </select>

          {/* Lesion visual */}
          <div className="relative aspect-video rounded-2xl overflow-hidden"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}>
            <img
              src={sB.imageUrl || '/assets/sample4.jpg'}
              alt={sB.disease}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/assets/sample4.jpg'
              }}
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md"
              style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}>
              {sB.bodyLocation}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
              <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Area</div>
              <div className="text-base font-black" style={{ color: 'var(--violet)' }}>{sB.affectedArea.toFixed(1)}%</div>
            </div>
            <div className="p-2.5 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
              <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Condition</div>
              <div className="text-xs font-bold truncate mt-0.5" style={{ color: 'var(--text-primary)' }}>{sB.disease?.split(' ')[0]}</div>
            </div>
            <div className="p-2.5 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
              <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Risk</div>
              <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--violet)' }}>{sB.progressionRisk}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Delta Metrics Banner */}
      <div className="premium-card rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Surface Area Progression Delta
          </div>
          <div className="text-2xl font-black flex items-center justify-center md:justify-start gap-2"
            style={{ color: change > 0 ? 'var(--rose)' : 'var(--emerald)' }}>
            {change > 0 ? <ArrowUpRight size={24} /> : <ArrowDownRight size={24} />}
            {change > 0 ? `+${change.toFixed(1)}% Expansion` : `${change.toFixed(1)}% Reduction`}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Timeline span: {sA.date} → {sB.date}
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            to={`/app/lesion/${sB.id}`}
            className="rounded-2xl px-5 py-3 text-xs font-bold transition-all"
            style={{ background: 'var(--violet-dim)', border: '1px solid var(--violet)', color: 'var(--violet)' }}
          >
            Open Lesion Overlay
          </Link>
          <Link
            to={`/app/report/${sB.id}`}
            className="rounded-2xl px-5 py-3 text-xs font-bold premium-button shadow-lg"
          >
            Generate Report
          </Link>
        </div>
      </div>
    </div>
  )
}