import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { readToken, readScanHistory } from '../utils/appStorage'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Search, Calendar } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

const RISK_COLORS: Record<string, string> = {
  Low: 'var(--emerald)',
  Moderate: 'var(--teal)',
  High: 'var(--amber)',
  Urgent: 'var(--rose)',
}

function RiskBadge({ risk }: { risk: string }) {
  const color = RISK_COLORS[risk] || 'var(--text-muted)'
  return (
    <span
      className="rounded-full px-2.5 py-1 text-[10px] font-extrabold"
      style={{ background: 'var(--bg-subtle-hover)', border: `1px solid ${color}`, color }}
    >
      {risk}
    </span>
  )
}

export default function History() {
  const [scans, setScans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterRisk, setFilterRisk] = useState('All')

  useEffect(() => {
    async function load() {
      if (isStaticDeployment() || !API_BASE) {
        const cached = readScanHistory()
        setScans(cached.map((c) => ({
          id: c.id,
          date: c.date,
          disease: c.disease,
          body_location: c.bodyLocation,
          affected_area: c.affectedArea,
          image_url: c.imageUrl,
          progression_risk: c.progressionRisk,
          risk_score: c.riskScore
        })))
        setLoading(false)
        return
      }

      try {
        const token = readToken()
        const response = await fetch(`${API_BASE}/api/scans`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        if (!response.ok) { setScans([]); return }
        const payload = await response.json()
        setScans(payload.scans || [])
      } catch {
        const cached = readScanHistory()
        setScans(cached.map((c) => ({
          id: c.id,
          date: c.date,
          disease: c.disease,
          body_location: c.bodyLocation,
          affected_area: c.affectedArea,
          image_url: c.imageUrl,
          progression_risk: c.progressionRisk,
          risk_score: c.riskScore
        })))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = scans.filter((s) => {
    const matchSearch = !search || (s.disease || '').toLowerCase().includes(search.toLowerCase()) || (s.body_location || '').toLowerCase().includes(search.toLowerCase())
    const matchRisk = filterRisk === 'All' || s.progression_risk === filterRisk
    return matchSearch && matchRisk
  })

  // Analytics data
  const diseaseCount: Record<string, number> = {}
  scans.forEach((s) => {
    const key = s.disease || 'Unknown'
    diseaseCount[key] = (diseaseCount[key] || 0) + 1
  })
  const pieData = Object.entries(diseaseCount).map(([name, value]) => ({ name, value }))
  const PIE_COLORS = ['#0d9488', '#6366f1', '#d97706', '#e11d48', '#0284c7', '#059669']

  const monthlyData: Record<string, number> = {}
  scans.forEach((s) => {
    const month = s.date?.slice(0, 7) || 'N/A'
    monthlyData[month] = (monthlyData[month] || 0) + 1
  })
  const barData = Object.entries(monthlyData).sort().slice(-6).map(([month, count]) => ({
    month: month.slice(5),
    count
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
      return (
        <div className="rounded-xl px-3 py-2 text-xs shadow-md" style={{ background: 'var(--bg-surface)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}>
          <div style={{ color: 'var(--teal)', fontWeight: 700 }}>{label}</div>
          <div>{payload[0].value} scans</div>
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: 'var(--teal)' }}>
            Monitoring Log
          </div>
          <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
            Scan History
          </h2>
        </div>
        <div className="text-2xl font-black" style={{ color: 'var(--violet)' }}>
          {scans.length}
        </div>
      </div>

      {/* Analytics Cards (only if we have data) */}
      {scans.length > 0 && (
        <div className="grid md:grid-cols-2 gap-5">
          {/* Disease Distribution Pie */}
          <div className="premium-card rounded-3xl p-5">
            <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Condition Distribution
            </h3>
            <div className="flex items-center gap-4">
              <div style={{ width: 120, height: 120 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx={55} cy={55} innerRadius={30} outerRadius={55} dataKey="value" paddingAngle={3}>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {pieData.slice(0, 4).map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2 text-[11px]">
                    <div className="h-2 w-2 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="truncate" style={{ color: 'var(--text-muted)' }}>{d.name}</span>
                    <span className="ml-auto font-bold" style={{ color: 'var(--text-secondary)' }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Monthly Frequency Bar */}
          <div className="premium-card rounded-3xl p-5">
            <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Monthly Scan Frequency
            </h3>
            <div style={{ height: 110 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                  <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill="var(--teal)" radius={[6, 6, 0, 0]}>
                    {barData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by condition or location..."
            className="input-dark w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', 'Low', 'Moderate', 'High', 'Urgent'].map((r) => (
            <button
              key={r}
              onClick={() => setFilterRisk(r)}
              className="rounded-xl px-3.5 py-2 text-xs font-bold transition-all"
              style={filterRisk === r ? {
                background: 'var(--teal-dim)',
                border: '1px solid var(--teal)',
                color: 'var(--teal)',
              } : {
                background: 'var(--bg-subtle)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-muted)',
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Scans List */}
      {loading && (
        <div className="premium-card rounded-2xl p-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Loading scan history...
        </div>
      )}
      {!loading && filtered.length === 0 && (
        <div className="premium-card rounded-2xl p-8 text-center">
          <Calendar size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            {scans.length === 0 ? 'No scan history yet' : 'No results match your filters'}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {scans.length === 0 ? 'Run your first AI scan to begin monitoring' : 'Try adjusting your search or filter'}
          </div>
          {scans.length === 0 && (
            <Link to="/app/new-scan" className="mt-4 inline-block text-xs font-bold" style={{ color: 'var(--teal)' }}>
              Start New Scan →
            </Link>
          )}
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((scan, idx) => {
          const riskColor = RISK_COLORS[scan.progression_risk] || 'var(--text-muted)'
          return (
            <div
              key={scan.id}
              className="premium-card flex flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center md:justify-between"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-black"
                  style={{
                    background: 'var(--bg-subtle)',
                    border: `1px solid ${riskColor}`,
                    color: riskColor,
                  }}
                >
                  {(scan.disease || 'S').slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {scan.disease || 'Unknown condition'}
                  </div>
                  <div className="text-[11px] mt-0.5 flex items-center gap-3" style={{ color: 'var(--text-muted)' }}>
                    <span>{scan.body_location}</span>
                    <span>·</span>
                    <span>{scan.date}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start gap-2 md:items-end">
                <div className="flex items-center gap-2">
                  <RiskBadge risk={scan.progression_risk || 'Moderate'} />
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {Number(scan.affected_area || 0).toFixed(1)}% area
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/app/result/${scan.id}`}
                    className="rounded-xl px-3.5 py-1.5 text-[11px] font-bold transition-all"
                    style={{ background: 'var(--teal-dim)', border: '1px solid var(--glass-border-strong)', color: 'var(--teal)' }}
                  >
                    View Result
                  </Link>
                  <Link
                    to={`/app/lesion/${scan.id}`}
                    className="rounded-xl px-3.5 py-1.5 text-[11px] font-bold transition-all"
                    style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
                  >
                    Overlay
                  </Link>
                  <Link
                    to={`/app/report/${scan.id}`}
                    className="rounded-xl px-3.5 py-1.5 text-[11px] font-bold transition-all"
                    style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
                  >
                    Report
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}