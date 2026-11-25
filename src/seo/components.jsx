import { interpolate } from 'remotion'
import { colors, font } from '../theme'

export const scoreColor = (score) => (score >= 80 ? colors.brandHover : score >= 55 ? colors.amber : colors.copper)

export const ScoreRing = ({ score, size = 220, stroke = 20, label, labelSize = 24, locale }) => {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const rounded = Math.round(score)
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={colors.sand} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={scoreColor(rounded)}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <div
        style={{
          ...font,
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: colors.ink,
        }}
      >
        <div style={{ fontSize: size * 0.3, fontWeight: 900, lineHeight: 1 }}>{rounded.toLocaleString(locale)}</div>
        {label && <div style={{ fontSize: labelSize, color: colors.mutedInk, marginTop: 6 }}>{label}</div>}
      </div>
    </div>
  )
}

export const AppWindow = ({ name, tabs, activeTab = 0, progress = 1, top = 420, children, style }) => (
  <div
    style={{
      ...font,
      position: 'absolute',
      top,
      width: 960,
      borderRadius: 30,
      background: colors.white,
      border: '2px solid rgba(30,58,42,0.12)',
      boxShadow: '0 30px 80px rgba(30,58,42,0.16)',
      overflow: 'hidden',
      opacity: progress,
      transform: `translateY(${interpolate(progress, [0, 1], [70, 0])}px)`,
      ...style,
    }}
  >
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 26,
        padding: '20px 30px',
        background: colors.brand,
        color: colors.cream,
      }}
    >
      <div style={{ fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap' }}>🔎 {name}</div>
      <div style={{ display: 'flex', gap: 8, marginInlineStart: 'auto' }}>
        {tabs.map((tab, i) => (
          <div
            key={tab}
            style={{
              fontSize: 22,
              fontWeight: 700,
              padding: '8px 16px',
              borderRadius: 999,
              whiteSpace: 'nowrap',
              background: i === activeTab ? colors.cream : 'transparent',
              color: i === activeTab ? colors.brand : 'rgba(251,247,240,0.7)',
            }}
          >
            {tab}
          </div>
        ))}
      </div>
    </div>
    <div style={{ padding: 30, background: colors.sand }}>{children}</div>
  </div>
)

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
