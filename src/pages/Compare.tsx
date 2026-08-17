import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { readToken, readScanHistory } from '../utils/appStorage'
import { ArrowUpRight, ArrowDownRight, Activity, Calendar, ArrowRight, Camera, GitCompare } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

export default function Compare() {
  const [scans, setScans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [a, setA] = useState('')
  const [b, setB] = useState('')

  useEffect(() => {
    async function load() {
      if (isStaticDeployment() || !API_BASE) {
        const cached = readScanHistory()
        const list = cached.map((c) => ({
          id: c.id, date: c.date, disease: c.disease, body_location: c.bodyLocation,
          affected_area: c.affectedArea, image_url: c.imageUrl,
          progression_risk: c.progressionRisk, risk_score: c.riskScore
        }))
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

        let list: any[] = []
        if (response.ok) {
          const payload = await response.json()
          list = payload.scans || []
        }

        if (list.length === 0) {
          const cached = readScanHistory()
          list = cached.map((c) => ({
            id: c.id, date: c.date, disease: c.disease, body_location: c.bodyLocation,
            affected_area: c.affectedArea, image_url: c.imageUrl,
            progression_risk: c.progressionRisk, risk_score: c.riskScore
          }))
        }

        setScans(list)
        if (list.length > 0) {
          setA(list[list.length > 1 ? list.length - 2 : 0]?.id)
          setB(list[list.length - 1]?.id)
        }
      } catch {
        const cached = readScanHistory()
        const list = cached.map((c) => ({
          id: c.id, date: c.date, disease: c.disease, body_location: c.bodyLocation,
          affected_area: c.affectedArea, image_url: c.imageUrl,
          progression_risk: c.progressionRisk, risk_score: c.riskScore
        }))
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
        <div className="text-sm animate-pulse" style={{ color: 'var(--text-muted)' }}>Loading scan history...</div>
      </div>
    )
  }

  if (!scans.length || !sA || !sB) {
    return (
      <div className="max-w-3xl space-y-4 animate-fade-in-up">
        <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
          Longitudinal Analysis
        </div>
        <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Compare Scans</h2>
        <div className="premium-card rounded-3xl p-8 text-center">
          <GitCompare size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <div className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            No scan history available
          </div>
          <div className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
            Perform at least two scans to compare progression.
          </div>
          <Link
            to="/app/new-scan"
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold premium-button"
            style={{ color: '#060c1a' }}
          >
            <Camera size={16} /> Start First Scan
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
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Baseline Scan (Before)
            </span>
            <span
              className="rounded-full px-2.5 py-1 text-[10px] font-bold"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
            >
              {sA.date}
            </span>
          </div>

          <select value={a} onChange={(e) => setA(e.target.value)} style={selectStyle}>
            {scans.map((s) => (
              <option key={s.id} value={s.id} style={{ background: '#0b1528', color: '#e8f0fe' }}>
                {s.date} — {s.disease} ({s.body_location})
              </option>
            ))}
          </select>

          <div className="overflow-hidden rounded-2xl h-56 relative" style={{ background: '#0a1020' }}>
            <img src={sA.image_url || '/assets/sample4.jpg'} alt="Baseline scan" className="h-full w-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent 60%)' }} />
            <div className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold"
              style={{ background: 'rgba(0,0,0,0.65)', color: '#e8f0fe', backdropFilter: 'blur(8px)' }}>
              {sA.disease}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-3.5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
              <div className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Affected Area</div>
              <div className="text-xl font-black" style={{ color: 'var(--teal)' }}>{beforeArea.toFixed(1)}%</div>
            </div>
            <div className="rounded-2xl p-3.5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
              <div className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Risk Level</div>
              <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{sA.progression_risk || 'Moderate'}</div>
            </div>
          </div>
        </div>

        {/* Scan B — Current */}
        <div className="premium-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Follow-up Scan (After)
            </span>
            <span
              className="rounded-full px-2.5 py-1 text-[10px] font-bold"
              style={{ background: 'rgba(0,229,204,0.12)', border: '1px solid rgba(0,229,204,0.3)', color: 'var(--teal)' }}
            >
              {sB.date}
            </span>
          </div>

          <select value={b} onChange={(e) => setB(e.target.value)} style={selectStyle}>
            {scans.map((s) => (
              <option key={s.id} value={s.id} style={{ background: '#0b1528', color: '#e8f0fe' }}>
                {s.date} — {s.disease} ({s.body_location})
              </option>
            ))}
          </select>

          <div className="overflow-hidden rounded-2xl h-56 relative" style={{ background: '#0a1020' }}>
            <img src={sB.image_url || '/assets/sample4.jpg'} alt="Follow-up scan" className="h-full w-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent 60%)' }} />
            <div className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold"
              style={{ background: 'rgba(0,229,204,0.3)', color: '#00e5cc', backdropFilter: 'blur(8px)' }}>
              {sB.disease}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-3.5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
              <div className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Affected Area</div>
              <div className="text-xl font-black" style={{ color: 'var(--teal)' }}>{afterArea.toFixed(1)}%</div>
            </div>
            <div className="rounded-2xl p-3.5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
              <div className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Risk Level</div>
              <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{sB.progression_risk || 'Moderate'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Delta Summary */}
      <div className="premium-card rounded-3xl p-6 space-y-4">
        <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Activity size={18} style={{ color: 'var(--teal)' }} />
          Longitudinal Progression Summary
        </h3>

        <div className="grid md:grid-cols-3 gap-4">
          {/* Time Window */}
          <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
            <div className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 mb-2" style={{ color: 'var(--text-muted)' }}>
              <Calendar size={12} /> Time Window
            </div>
            <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              {sA.date} <ArrowRight size={12} className="inline mx-1" style={{ color: 'var(--text-muted)' }} /> {sB.date}
            </div>
          </div>

          {/* Area Change */}
          <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Area Change</div>
            <div className="text-base font-black flex items-center gap-1">
              {change > 0 ? (
                <span style={{ color: 'var(--amber)' }} className="flex items-center">+{change.toFixed(1)}% <ArrowUpRight size={16} /></span>
              ) : change < 0 ? (
                <span style={{ color: 'var(--emerald)' }} className="flex items-center">{change.toFixed(1)}% <ArrowDownRight size={16} /></span>
              ) : (
                <span style={{ color: 'var(--text-secondary)' }}>Stable (0.0%)</span>
              )}
            </div>
          </div>

          {/* Risk Delta */}
          <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Risk Score Shift</div>
            <div className="text-base font-black flex items-center gap-1">
              {riskDelta > 0 ? (
                <span style={{ color: 'var(--amber)' }} className="flex items-center">+{riskDelta} pts <ArrowUpRight size={16} /></span>
              ) : riskDelta < 0 ? (
                <span style={{ color: 'var(--emerald)' }} className="flex items-center">{riskDelta} pts <ArrowDownRight size={16} /></span>
              ) : (
                <span style={{ color: 'var(--text-secondary)' }}>Stable</span>
              )}
            </div>
          </div>
        </div>

        <div
          className="rounded-2xl p-4 text-xs leading-relaxed"
          style={{ background: 'rgba(0,229,204,0.06)', border: '1px solid rgba(0,229,204,0.15)' }}
        >
          <span className="font-bold" style={{ color: 'var(--teal)' }}>Clinical Insight: </span>
          <span style={{ color: 'var(--text-muted)' }}>
            {change > 0
              ? 'The overall lesion surface area has expanded across the monitored timeline. Continue scheduled reviews and consider dermatologist consultation.'
              : change < 0
              ? 'Lesion surface area demonstrates positive regression and stability over the monitoring interval. Keep up your care routine!'
              : 'Lesion boundary parameters remain stable with no acute change detected.'}
          </span>
        </div>

        {/* Navigation links */}
        <div className="flex gap-3 flex-wrap pt-1">
          <Link to={`/app/result/${sA.id}`}
            className="rounded-xl px-4 py-2 text-xs font-bold"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
            View Baseline Result →
          </Link>
          <Link to={`/app/result/${sB.id}`}
            className="rounded-xl px-4 py-2 text-xs font-bold"
            style={{ background: 'rgba(0,229,204,0.1)', border: '1px solid rgba(0,229,204,0.25)', color: 'var(--teal)' }}>
            View Latest Result →
          </Link>
        </div>
      </div>
    </div>
  )
}