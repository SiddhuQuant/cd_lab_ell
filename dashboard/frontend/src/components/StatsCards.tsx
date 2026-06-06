import React from 'react'
import type { CheckerStats } from '../types'

interface CardProps {
  label: string
  value: number | string
  icon: React.ReactNode
  accent?: string
}

function StatCard({ label, value, icon, accent = '#0078d4' }: CardProps) {
  return (
    <div
      className="flex items-center gap-3 bg-[#252526] rounded border border-[#3c3c3c] p-3 flex-1 min-w-0"
      style={{ borderLeftColor: accent, borderLeftWidth: 3 }}
    >
      <div style={{ color: accent }}>{icon}</div>
      <div className="min-w-0">
        <div className="text-lg font-bold text-white leading-none">{value}</div>
        <div className="text-xs text-[#858585] mt-0.5 truncate">{label}</div>
      </div>
    </div>
  )
}

interface StatsCardsProps {
  stats: CheckerStats
  runtimeMs: number
}

export default function StatsCards({ stats, runtimeMs }: StatsCardsProps) {
  const runtimeStr =
    runtimeMs < 1000
      ? `${runtimeMs.toFixed(1)} ms`
      : `${(runtimeMs / 1000).toFixed(2)} s`

  return (
    <div className="flex gap-2 flex-wrap">
      <StatCard
        label="Files Analyzed"
        value={stats.files_analyzed}
        accent="#0078d4"
        icon={
          <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
            <path d="M9 1H3a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V5L9 1zm0 1.5L12.5 5H9V2.5z" />
          </svg>
        }
      />
      <StatCard
        label="Procedures Discovered"
        value={stats.procedures_discovered}
        accent="#4ec9b0"
        icon={
          <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6 3l-5 5 5 5 1-1-4-4 4-4-1-1zm4 0l5 5-5 5-1-1 4-4-4-4 1-1z" />
          </svg>
        }
      />
      <StatCard
        label="Call Sites Discovered"
        value={stats.call_sites_discovered}
        accent="#9cdcfe"
        icon={
          <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1l-7 7 1.4 1.4L8 3.8l5.6 5.6L15 8 8 1zm0 4L1 12l1.4 1.4L8 7.8l5.6 5.6L15 12 8 5z" />
          </svg>
        }
      />
      <StatCard
        label="Mismatches Detected"
        value={stats.mismatches_detected}
        accent={stats.mismatches_detected > 0 ? '#f44747' : '#4ec9b0'}
        icon={
          stats.mismatches_detected > 0 ? (
            <svg width="18" height="18" viewBox="0 0 16 16" fill="#f44747">
              <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3h1.5v5h-1.5V4zm0 6h1.5v1.5h-1.5V10z" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 16 16" fill="#4ec9b0">
              <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.5 5l-4 5-2.5-2.5 1-1 1.5 1.5 3-3.75 1 .75z" />
            </svg>
          )
        }
      />
      <StatCard
        label="Analysis Runtime"
        value={runtimeStr}
        accent="#ce9178"
        icon={
          <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm.5 3v4.25l2.5 2.5-.75.75-2.75-2.75V4h1z" />
          </svg>
        }
      />
    </div>
  )
}
