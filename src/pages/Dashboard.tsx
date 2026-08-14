import React, { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { Link } from 'react-router-dom'
import { resolveApiBaseUrl } from '../config/api'
import { readToken, readScanHistory } from '../utils/appStorage'
import { Camera, Activity, Calendar, ShieldCheck, ArrowRight, Layers, FileText, Sparkles, TrendingUp } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

type DashboardData = {
  latest: any
  trend: Array<{ date: string; affected: number }>
  totalScans: number
}

export default function Dashboard() {
  const [dashboard, setDashboard] = useState<DashboardData>({ latest: null, trend: [], totalScans: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const token = readToken()
        const response = await fetch(`${API_BASE}/api/dashboard`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })

        if (response.ok) {
          const payload = await response.json()
          setDashboard({
            latest: payload.latest,
            trend: payload.trend || [],
            totalScans: payload.totalScans || 0
          })
        } else {
          // Fallback to local session storage
          const history = readScanHistory()
          const latestItem = history[0] || null
          const trendList = history.slice(0, 6).reverse().map((s) => ({
            date: s.date ? s.date.slice(5) : 'N/A',
            affected: Number(s.affectedArea || 0)
          }))
          setDashboard({
            latest: latestItem ? {
              id: latestItem.id,
              date: latestItem.date,
              disease: latestItem.disease,
              confidence: latestItem.confidence,
              affected_area: latestItem.affectedArea,
              progression_risk: latestItem.progressionRisk,
              risk_score: latestItem.riskScore,
              body_location: latestItem.bodyLocation,
              image_url: latestItem.imageUrl
            } : null,
            trend: trendList,
            totalScans: history.length
          })
        }
      } catch {
        const history = readScanHistory()
        const latestItem = history[0] || null
        const trendList = history.slice(0, 6).reverse().map((s) => ({
          date: s.date ? s.date.slice(5) : 'N/A',
          affected: Number(s.affectedArea || 0)
        }))
        setDashboard({
          latest: latestItem ? {
            id: latestItem.id,
            date: latestItem.date,
            disease: latestItem.disease,
            confidence: latestItem.confidence,
            affected_area: latestItem.affectedArea,
            progression_risk: latestItem.progressionRisk,
            risk_score: latestItem.riskScore,
            body_location: latestItem.bodyLocation,
            image_url: latestItem.imageUrl
          } : null,
          trend: trendList,
          totalScans: history.length
        })
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const latest = dashboard.latest
  const trend = dashboard.trend.length > 0 ? dashboard.trend : [
    { date: 'Jun 10', affected: 5.2 },
    { date: 'Jul 01', affected: 6.8 },
    { date: 'Aug 14', affected: 8.4 }
  ]

  return (
    <div className="max-w-6xl space-y-6">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-r from-[rgba(9,34,45,0.96)] via-[rgba(19,51,67,0.95)] to-[rgba(12,49,65,0.96)] p-6 md:p-8 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/20 px-3.5 py-1 text-xs font-bold text-cyan-200 backdrop-blur-md border border-cyan-400/20">
              <Sparkles size={14} className="text-cyan-300 animate-pulse" /> AI Dermatology Companion v2.4
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
              Longitudinal Skin Health Intelligence
            </h1>
            <p className="text-sm text-sky-100/80 leading-relaxed">
              Track lesion expansion, analyze ABCDE morphological criteria, and generate clinical-grade progress reports with computer vision.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/app/new-scan"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#1db7b2] to-[#73c8ff] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/30 hover:scale-105 transition-all"
            >
              <Camera size={18} /> New AI Scan
            </Link>
          </div>
        </div>

        {/* Ambient Glow Circles */}
        <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />
      </div>

      {/* Top Clinical Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Scans */}
        <div className="premium-card rounded-[26px] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Scans</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Camera size={18} />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-slate-900">{dashboard.totalScans}</div>
            <div className="text-xs font-medium text-slate-500 mt-1">Logged monitoring records</div>
          </div>
        </div>

        {/* Latest Condition */}
        <div className="premium-card rounded-[26px] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Latest Condition</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
              <Activity size={18} />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-xl font-black text-slate-900 truncate">{latest?.disease || 'No scan yet'}</div>
            <div className="text-xs font-medium text-slate-500 mt-1">
              Confidence: {latest?.confidence ? Math.round(Number(latest.confidence) * 100) : 0}%
            </div>
          </div>
        </div>

        {/* Affected Area */}
        <div className="premium-card rounded-[26px] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Affected Area</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-slate-900">{latest?.affected_area ?? 0}%</div>
            <div className="text-xs font-medium text-slate-500 mt-1">Current surface coverage</div>
          </div>
        </div>

        {/* Risk Level */}
        <div className="premium-card rounded-[26px] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Progression Risk</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <ShieldCheck size={18} />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-xl font-black text-amber-700">{latest?.progression_risk || 'Moderate'}</div>
            <div className="text-xs font-medium text-slate-500 mt-1">Risk score: {latest?.risk_score ? Math.round(Number(latest.risk_score) * 100) : 64} / 100</div>
          </div>
        </div>
      </div>

      {/* Main Charts & Action Section */}
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6">
        {/* Progression Recharts Graph */}
        <div className="premium-card rounded-[32px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp size={18} className="text-teal-600" /> Affected Lesion Area Trend
              </h3>
              <p className="text-xs text-slate-500">Longitudinal area percentage change across recent scans</p>
            </div>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 border border-teal-100">
              Active Trend
            </span>
          </div>

          <div style={{ height: 230 }} className="w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1db7b2" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#1db7b2" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis unit="%" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="affected" stroke="#1db7b2" strokeWidth={3} fillOpacity={1} fill="url(#areaGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions & Care Plan */}
        <div className="space-y-5">
          {/* Quick Nav Shortcuts */}
          <div className="premium-card rounded-[32px] p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Quick Shortcuts</h3>

            <div className="space-y-2.5">
              <Link
                to={latest ? `/app/result/${latest.id}` : '/app/new-scan'}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:bg-slate-50 transition-all text-xs font-semibold text-slate-800"
              >
                <span className="flex items-center gap-2.5">
                  <Activity size={16} className="text-teal-600" /> Latest Diagnostic Result
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>

              <Link
                to={latest ? `/app/lesion/${latest.id}` : '/app/new-scan'}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:bg-slate-50 transition-all text-xs font-semibold text-slate-800"
              >
                <span className="flex items-center gap-2.5">
                  <Layers size={16} className="text-cyan-600" /> AI Lesion Overlay Canvas
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>

              <Link
                to="/app/compare"
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:bg-slate-50 transition-all text-xs font-semibold text-slate-800"
              >
                <span className="flex items-center gap-2.5">
                  <TrendingUp size={16} className="text-sky-600" /> Side-by-Side Comparison
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>

              <Link
                to={latest ? `/app/report/${latest.id}` : '/app/report/latest'}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:bg-slate-50 transition-all text-xs font-semibold text-slate-800"
              >
                <span className="flex items-center gap-2.5">
                  <FileText size={16} className="text-emerald-600" /> Clinical Assessment PDF
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}