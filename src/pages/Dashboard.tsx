import React, { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { Link } from 'react-router-dom'
import { resolveApiBaseUrl } from '../config/api'
import { readToken, readScanHistory } from '../utils/appStorage'
import { Camera, Activity, ShieldCheck, ArrowRight, Layers, FileText, Sparkles, TrendingUp, MessageSquare, BookOpen, Zap, ChevronRight } from 'lucide-react'

const API_BASE = resolveApiBaseUrl()

type DashboardData = {
  latest: any
  trend: Array<{ date: string; affected: number }>
  totalScans: number
}

// Skin Health Score radial gauge
function HealthGauge({ score }: { score: number }) {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const clampedScore = Math.max(0, Math.min(100, score))
  // We only draw 75% of the circle (270 degrees)
  const arc = circumference * 0.75
  const offset = arc - (arc * clampedScore) / 100

  const getColor = (s: number) => {
    if (s >= 75) return '#00e87d'
    if (s >= 50) return '#00e5cc'
    if (s >= 30) return '#ffb547'
    return '#ff5e7e'
  }

  const getLabel = (s: number) => {
    if (s >= 75) return 'Excellent'
    if (s >= 50) return 'Good'
    if (s >= 30) return 'Fair'
    return 'Needs Attention'
  }

  const color = getColor(clampedScore)

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: 140, height: 140 }}>
        <svg width={140} height={140} viewBox="0 0 140 140">
          {/* Background arc */}
          <circle
            cx={70} cy={70} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={10}
            strokeDasharray={`${arc} ${circumference}`}
            strokeDashoffset={0}
            transform="rotate(135, 70, 70)"
            strokeLinecap="round"
          />
          {/* Colored arc */}
          <circle
            cx={70} cy={70} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={10}
            strokeDasharray={`${arc} ${circumference}`}
            strokeDashoffset={offset}
            transform="rotate(135, 70, 70)"
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 8px ${color})`,
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          />
        </svg>
        {/* Center score */}
        <div className="absolute inset-0 flex flex-col items-center justify-center mt-2">
          <div className="text-3xl font-black" style={{ color }}>{clampedScore}</div>
          <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Score
          </div>
        </div>
      </div>
      <div className="text-sm font-bold mt-1" style={{ color }}>
        {getLabel(clampedScore)}
      </div>
      <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
        Skin Health Index
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-2xl px-4 py-3 text-xs"
        style={{
          background: 'rgba(6,12,26,0.95)',
          border: '1px solid rgba(0,229,204,0.2)',
          color: '#e8f0fe',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}
      >
        <div className="font-bold mb-1" style={{ color: '#00e5cc' }}>{label}</div>
        <div>{payload[0].value?.toFixed(1)}% affected</div>
      </div>
    )
  }
  return null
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

  // Calculate Skin Health Score (0-100)
  const riskScore = latest?.risk_score ? Number(latest.risk_score) : 0.5
  const affectedArea = latest?.affected_area ? Number(latest.affected_area) : 0
  const rawScore = 100 - (riskScore * 60) - (affectedArea * 1.5)
  const healthScore = Math.round(Math.max(10, Math.min(100, rawScore)))

  const stats = [
    {
      label: 'Total Scans',
      value: dashboard.totalScans.toString(),
      sub: 'Monitoring records',
      icon: Camera,
      cls: 'stat-card-teal',
      color: '#00e5cc',
    },
    {
      label: 'Latest Condition',
      value: latest?.disease?.split(' ').slice(0, 2).join(' ') || 'No scan',
      sub: `${latest?.confidence ? Math.round(Number(latest.confidence) * 100) : 0}% confidence`,
      icon: Activity,
      cls: 'stat-card-violet',
      color: '#a78bff',
    },
    {
      label: 'Affected Area',
      value: `${latest?.affected_area ?? 0}%`,
      sub: 'Surface coverage',
      icon: TrendingUp,
      cls: 'stat-card-amber',
      color: '#ffb547',
    },
    {
      label: 'Progression Risk',
      value: latest?.progression_risk || 'Moderate',
      sub: `Risk score: ${latest?.risk_score ? Math.round(Number(latest.risk_score) * 100) : 64} / 100`,
      icon: ShieldCheck,
      cls: 'stat-card-rose',
      color: '#ff8fa8',
    },
  ]

  const shortcuts = [
    {
      to: latest ? `/app/result/${latest.id}` : '/app/new-scan',
      label: 'Latest Diagnostic Result',
      icon: Activity,
      color: '#00e5cc',
    },
    {
      to: latest ? `/app/lesion/${latest.id}` : '/app/new-scan',
      label: 'AI Lesion Canvas Overlay',
      icon: Layers,
      color: '#7c5cff',
    },
    {
      to: '/app/compare',
      label: 'Side-by-Side Comparison',
      icon: TrendingUp,
      color: '#ffb547',
    },
    {
      to: latest ? `/app/report/${latest.id}` : '/app/report/latest',
      label: 'Clinical Assessment Report',
      icon: FileText,
      color: '#00e87d',
    },
    {
      to: '/app/ai-chat',
      label: 'AI Skin Advisor Chat',
      icon: MessageSquare,
      color: '#38b2f8',
    },
    {
      to: '/app/learn',
      label: 'Skin Education Hub',
      icon: BookOpen,
      color: '#ff8fa8',
    },
  ]

  return (
    <div className="max-w-6xl space-y-6 pb-24 md:pb-0">

      {/* Hero Banner */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 md:p-8"
        style={{
          background: 'linear-gradient(135deg, rgba(0,229,204,0.12) 0%, rgba(124,92,255,0.10) 50%, rgba(6,12,26,0.95) 100%)',
          border: '1px solid rgba(0,229,204,0.18)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        {/* Ambient orbs */}
        <div
          className="absolute -top-20 -right-20 h-64 w-64 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(0,229,204,0.12), transparent 70%)' }}
        />
        <div
          className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,92,255,0.10), transparent 70%)' }}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-lg">
            <div
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold"
              style={{ background: 'rgba(0,229,204,0.12)', border: '1px solid rgba(0,229,204,0.25)', color: '#00e5cc' }}
            >
              <Sparkles size={13} className="animate-pulse" />
              AI Dermatology Companion v2.4
            </div>
            <h1
              className="text-3xl md:text-4xl font-black tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Skin Health
              <span className="gradient-text-teal"> Intelligence</span>
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Track lesion expansion, analyze ABCDE criteria, and generate clinical-grade reports with computer vision AI.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Health Score Gauge */}
            {!loading && <HealthGauge score={healthScore} />}

            {/* CTA */}
            <Link
              to="/app/new-scan"
              className="inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-extrabold premium-button"
            >
              <Camera size={18} /> New AI Scan
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`premium-card ${s.cls} rounded-2xl p-5`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                {s.label}
              </span>
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{ background: `${s.color}18`, color: s.color }}
              >
                <s.icon size={16} />
              </div>
            </div>
            <div className="text-2xl font-black truncate" style={{ color: s.color }}>
              {s.value}
            </div>
            <div className="text-[11px] mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>
              {s.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Charts + Shortcuts */}
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
        {/* Area Chart */}
        <div className="premium-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <TrendingUp size={16} style={{ color: '#00e5cc' }} />
                Affected Area Trend
              </h3>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Longitudinal area change across recent scans
              </p>
            </div>
            <span
              className="rounded-full px-3 py-1 text-[11px] font-bold"
              style={{ background: 'rgba(0,229,204,0.1)', border: '1px solid rgba(0,229,204,0.2)', color: '#00e5cc' }}
            >
              Live
            </span>
          </div>

          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tealGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5cc" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00e5cc" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  stroke="rgba(255,255,255,0.15)"
                  tick={{ fill: '#5a6b88', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  unit="%"
                  stroke="rgba(255,255,255,0.15)"
                  tick={{ fill: '#5a6b88', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="affected"
                  stroke="#00e5cc"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#tealGradient)"
                  dot={{ fill: '#00e5cc', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#00e5cc', strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Shortcuts */}
        <div className="premium-card rounded-3xl p-6">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Zap size={16} style={{ color: '#7c5cff' }} />
            Quick Actions
          </h3>
          <div className="space-y-2">
            {shortcuts.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                className="flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-all group"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'
                  ;(e.currentTarget as HTMLElement).style.borderColor = `${s.color}30`
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)'
                  ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.05)'
                }}
              >
                <span className="flex items-center gap-2.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
                    style={{ background: `${s.color}18`, color: s.color }}
                  >
                    <s.icon size={14} />
                  </div>
                  {s.label}
                </span>
                <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* AI Tip Banner */}
      <div
        className="rounded-2xl p-5 flex items-center gap-4"
        style={{
          background: 'linear-gradient(135deg, rgba(124,92,255,0.12), rgba(0,229,204,0.08))',
          border: '1px solid rgba(124,92,255,0.2)',
        }}
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: 'rgba(124,92,255,0.2)', color: '#a78bff' }}
        >
          <Sparkles size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>
            AI Tip of the Day
          </div>
          <div className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Regular monitoring every 30–60 days is key. Take photos at the same time, angle, and lighting for the most accurate progression analysis.
          </div>
        </div>
        <Link
          to="/app/ai-chat"
          className="shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-all"
          style={{
            background: 'rgba(124,92,255,0.2)',
            border: '1px solid rgba(124,92,255,0.3)',
            color: '#a78bff',
          }}
        >
          Ask AI →
        </Link>
      </div>
    </div>
  )
}