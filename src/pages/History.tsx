import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { resolveApiBaseUrl } from '../config/api'
import { readToken } from '../utils/appStorage'

const API_BASE = resolveApiBaseUrl()

export default function History() {
  const [scans, setScans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const token = readToken()
        const response = await fetch(`${API_BASE}/api/scans`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        if (!response.ok) {
          setScans([])
          return
        }
        const payload = await response.json()
        setScans(payload.scans || [])
      } catch {
        setScans([])
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Monitoring log</div>
          <h2 className="mt-2 text-2xl font-black text-slate-900">Scan history</h2>
        </div>
      </div>

      {loading && <div className="premium-card rounded-[26px] p-4 text-slate-500">Loading scan history…</div>}
      {!loading && scans.length === 0 && (
        <div className="premium-card rounded-[26px] p-5 text-slate-600">No scan history yet.</div>
      )}

      <div className="space-y-4">
        {scans.map((scan) => (
          <div key={scan.id} className="premium-card flex flex-col gap-4 rounded-[26px] p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-gradient-to-br from-[#dff9f7] to-[#eaf5ff] text-lg font-bold text-slate-700">
                {scan.disease ? scan.disease.slice(0, 1).toUpperCase() : 'S'}
              </div>
              <div>
                <div className="text-lg font-bold text-slate-800">{scan.disease || 'Unknown condition'}</div>
                <div className="text-sm text-slate-500">{scan.body_location}</div>
                <div className="text-sm text-slate-500">{scan.date}</div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <div className="text-sm text-slate-600">Affected area: {Number(scan.affected_area || 0).toFixed(1)}%</div>
              <div className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">Risk: {scan.progression_risk}</div>
              <div className="flex gap-2">
                <Link to={`/app/result/${scan.id}`} className="rounded-full bg-slate-900 px-3 py-1.5 text-sm font-medium text-white">View</Link>
                <Link to={`/app/lesion/${scan.id}`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700">Overlay</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}