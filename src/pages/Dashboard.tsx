import React, { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { Link } from 'react-router-dom'
import { resolveApiBaseUrl, isStaticDeployment } from '../config/api'
import { readToken, readScanHistory } from '../utils/appStorage'
import { useAgeMode } from '../hooks/useAgeMode'
import { Camera, Activity, ShieldCheck, ArrowRight, Layers, FileText, Sparkles, TrendingUp, MessageSquare, BookOpen, Zap, ChevronRight, Award, Heart, Sun, Droplets } from 'lucide-react'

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
  const arc = circumference * 0.75
  const offset = arc - (arc * clampedScore) / 100

  const getColor = (s: number) => {
    if (s >= 75) return '#059669'
    if (s >= 50) return 'var(--teal)'
    if (s >= 30) return '#d97706'
    return '#e11d48'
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
          <circle
            cx={70} cy={70} r={radius}
            fill="none"
            stroke="var(--glass-border)"
            strokeWidth={10}
            strokeDasharray={`${arc} ${circumference}`}
            strokeDashoffset={0}
            transform="rotate(135, 70, 70)"
            strokeLinecap="round"
          />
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
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          />
        </svg>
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
        className="rounded-2xl px-4 py-3 text-xs shadow-lg"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--glass-border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="font-bold mb-1" style={{ color: 'var(--teal)' }}>{label}</div>
        <div>{payload[0].value?.toFixed(1)}% affected</div>
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const { ageMode, config: ageConfig } = useAgeMode()
  const [dashboard, setDashboard] = useState<DashboardData>({ latest: null, trend: [], totalScans: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (isStaticDeployment() || !API_BASE) {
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
        setLoading(false)
        return
      }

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
      color: 'var(--teal)',
    },
    {
      label: 'Latest Condition',
      value: latest?.disease?.split(' ').slice(0, 2).join(' ') || 'No scan',
      sub: `${latest?.confidence ? Math.round(Number(latest.confidence) * 100) : 0}% confidence`,
      icon: Activity,
      cls: 'stat-card-violet',
      color: 'var(--violet)',
    },
    {
      label: 'Affected Area',
      value: `${latest?.affected_area ?? 0}%`,
      sub: 'Surface coverage',
      icon: TrendingUp,
      cls: 'stat-card-amber',
      color: 'var(--amber)',
    },
    {
      label: 'Progression Risk',
      value: latest?.progression_risk || 'Moderate',
      sub: `Risk score: ${latest?.risk_score ? Math.round(Number(latest.risk_score) * 100) : 64} / 100`,
      icon: ShieldCheck,
      cls: 'stat-card-rose',
      color: 'var(--rose)',
    },
  ]

  const shortcuts = [
    {
      to: latest ? `/app/result/${latest.id}` : '/app/new-scan',
      label: 'Latest Diagnostic Result',
      icon: Activity,
      color: 'var(--teal)',
    },
    {
      to: latest ? `/app/lesion/${latest.id}` : '/app/new-scan',
      label: 'AI Lesion Canvas Overlay',
      icon: Layers,
      color: 'var(--violet)',
    },
    {
      to: '/app/compare',
      label: 'Side-by-Side Comparison',
      icon: TrendingUp,
      color: 'var(--amber)',
    },
    {
      to: latest ? `/app/report/${latest.id}` : '/app/report/latest',
      label: 'Clinical Assessment Report',
      icon: FileText,
      color: 'var(--emerald)',
    },
    {
      to: '/app/ai-chat',
      label: 'AI Skin Advisor Chat',
      icon: MessageSquare,
      color: 'var(--sky)',
    },
    {
      to: '/app/learn',
      label: 'Skin Education Hub',
      icon: BookOpen,
      color: 'var(--rose)',
    },
  ]

  return (
    <div className="max-w-6xl space-y-6 pb-24 md:pb-0">

      {/* Hero Banner */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 md:p-8"
        style={{
          background: ageMode === 'kids'
            ? 'linear-gradient(135deg, rgba(255,112,166,0.2) 0%, rgba(124,92,255,0.15) 60%, var(--bg-card) 100%)'
            : ageMode === 'seniors'
            ? 'linear-gradient(135deg, rgba(0,232,125,0.18) 0%, rgba(0,229,204,0.12) 60%, var(--bg-card) 100%)'
            : 'linear-gradient(135deg, var(--teal-dim) 0%, var(--violet-dim) 60%, var(--bg-card) 100%)',
          border: `1px solid ${ageConfig.accentColor}40`,
          boxShadow: 'var(--glass-shadow)',
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-lg">
            <div
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold"
              style={{ background: ageConfig.badgeBg, border: `1px solid ${ageConfig.accentColor}50`, color: ageConfig.accentColor }}
            >
              <span>{ageConfig.icon}</span>
              <span>{ageConfig.label} Interface Active</span>
            </div>
            <h1
              className="text-3xl md:text-4xl font-black tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {ageMode === 'kids' && <>Skin Defender <span style={{ color: ageConfig.accentColor }}>Command</span></>}
              {ageMode === 'teens' && <>Clear Skin <span className="gradient-text-teal">Intelligence</span></>}
              {ageMode === 'seniors' && <>Golden Care <span style={{ color: ageConfig.accentColor }}>Skin Health</span></>}
              {ageMode === 'adults' && <>Skin Health <span className="gradient-text-teal">Intelligence</span></>}
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {ageMode === 'kids' && 'Fun & safe skin habit tracking, gentle rash detection, and superhero badges.'}
              {ageMode === 'teens' && 'Track acne breakouts, UV sun danger index, and maintain your daily skincare streak.'}
              {ageMode === 'seniors' && 'Easy-to-read skin monitoring, rash checkups, and 1-tap reports for your doctor or caregiver.'}
              {ageMode === 'adults' && 'Track lesion expansion, analyze ABCDE criteria, and generate clinical-grade reports with computer vision AI.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {!loading && <HealthGauge score={healthScore} />}

            <Link
              to="/app/new-scan"
              className="inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-extrabold premium-button shadow-lg"
            >
              <Camera size={18} /> {ageMode === 'kids' ? 'Take Hero Photo' : 'New AI Scan'}
            </Link>
          </div>
        </div>
      </div>

      {/* Age-Specific Focus Widget */}
      <div
        className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
        style={{
          background: ageConfig.badgeBg,
          border: `1px solid ${ageConfig.accentColor}35`,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl"
            style={{ background: 'var(--bg-card)' }}
          >
            {ageConfig.icon}
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: ageConfig.accentColor }}>
              {ageConfig.label} Priorities
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-primary)' }}>
              {ageConfig.tagline}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ageConfig.focusAreas.slice(0, 3).map((f) => (
            <span
              key={f}
              className="text-[10px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)' }}
            >
              • {f}
            </span>
          ))}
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
                style={{ background: 'var(--bg-subtle)', color: s.color }}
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
                <TrendingUp size={16} style={{ color: 'var(--teal)' }} />
                Affected Area Trend
              </h3>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Longitudinal area change across recent scans
              </p>
            </div>
            <span
              className="rounded-full px-3 py-1 text-[11px] font-bold"
              style={{ background: 'var(--teal-dim)', border: '1px solid var(--glass-border-strong)', color: 'var(--teal)' }}
            >
              Live
            </span>
          </div>

          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tealGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  stroke="var(--glass-border)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  unit="%"
                  stroke="var(--glass-border)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="affected"
                  stroke="var(--teal)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#tealGradient)"
                  dot={{ fill: 'var(--teal)', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: 'var(--teal)', strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Shortcuts */}
        <div className="premium-card rounded-3xl p-6">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Zap size={16} style={{ color: 'var(--violet)' }} />
            Quick Actions
          </h3>
          <div className="space-y-2">
            {shortcuts.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                className="flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-all"
                style={{
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--glass-border)',
                }}
              >
                <span className="flex items-center gap-2.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
                    style={{ background: 'var(--bg-subtle-hover)', color: s.color }}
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
          background: 'linear-gradient(135deg, var(--violet-dim), var(--teal-dim))',
          border: '1px solid var(--glass-border-strong)',
        }}
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: 'var(--violet-dim)', color: 'var(--violet)' }}
        >
          <Sparkles size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>
            AI Tip of the Day
          </div>
          <div className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Regular monitoring every 30–60 days is key. Take photos at the same time, angle, and lighting for the most accurate progression analysis.
          </div>
        </div>
        <Link
          to="/app/ai-chat"
          className="shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-all"
          style={{
            background: 'var(--violet-dim)',
            border: '1px solid var(--violet)',
            color: 'var(--violet)',
          }}
        >
          Ask AI →
        </Link>
      </div>
    </div>
  )
}