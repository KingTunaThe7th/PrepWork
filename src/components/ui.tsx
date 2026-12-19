import type { ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <a className="brand" href="#/" onClick={onClick}>
      <span className="brand-mark" aria-hidden="true">
        <CheckCircle2 size={22} strokeWidth={2.4} />
      </span>
      <span className="brand-text">
        <span className="brand-name">
          Prep<span>Work</span>
        </span>
        <span className="brand-tag">Interview prep</span>
      </span>
    </a>
  )
}

interface ProgressRingProps {
  value: number
  size?: number
  stroke?: number
  label?: string
}

export function ProgressRing({ value, size = 132, stroke = 10, label }: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - clamped / 100)
  return (
    <div
      className={`ring${size < 120 ? ' ring-sm' : ''}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${clamped}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} fill="none" />
        <circle
          className="ring-value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-center" aria-hidden="true">
        <span className="ring-number">{clamped}</span>
        <span className="ring-unit">%</span>
      </div>
    </div>
  )
}

export function TopicBar({
  name,
  percent,
  detail,
  muted = false,
}: {
  name: string
  percent: number
  detail?: string
  muted?: boolean
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <div className={`topic-bar${muted ? ' is-muted' : ''}`}>
      <div className="topic-bar-head">
        <span className="topic-bar-name">{name}</span>
        <span className="topic-bar-value">
          {detail ?? `${clamped}%`}
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={`${name} score`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
      >
        <div className="progress-fill" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>
}

export function Pill({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'accent' | 'teal' | 'danger' | 'ink'
}) {
  return <span className={`pill pill-${tone}`}>{children}</span>
}
