import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors, font } from '../theme'

export const film = {
  bg: '#0b1510',
  bgGlow: '#1d3a29',
  card: '#fbf7f0',
  cardMuted: '#f1ebdf',
  ink: '#1b2a21',
  muted: '#6b7a6f',
  copper: colors.copper,
  amber: colors.amber,
  green: '#4a8a64',
  mint: '#7fc49a',
  gradient: `linear-gradient(90deg, ${colors.copper}, ${colors.amber})`,
}

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }

export const useSpring = (delay, config = { damping: 16 }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - delay, fps, config })
}

export const rise = (p, distance = 40) => ({
  opacity: p,
  transform: `translateY(${interpolate(p, [0, 1], [distance, 0])}px)`,
})

export const GradientText = ({ children, style }) => (
  <span
    style={{
      background: film.gradient,
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      ...style,
    }}
  >
    {children}
  </span>
)

// Four-point sparkle, the film's recurring AI motif.
export const Sparkle = ({ size = 60, style, glow = true }) => (
  <div
    style={{
      width: size,
      height: size,
      background: `linear-gradient(135deg, #ffe0a8, ${film.amber} 45%, ${film.copper})`,
      clipPath: 'polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)',
      filter: glow ? `drop-shadow(0 0 ${size / 3}px rgba(243,181,95,0.8))` : undefined,
      ...style,
    }}
  />
)

const ICONS = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  chart: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  star: <path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z" />,
  box: <path d="M3.5 7.5L12 3.5l8.5 4v9L12 20.5l-8.5-4zM3.5 7.5L12 11.5l8.5-4M12 11.5v9" />,
  sparkle: <path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />,
}

export const Icon = ({ name, size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="#fff"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {ICONS[name]}
  </svg>
)

export const IconTile = ({ name, size = 96 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.3,
      background: `linear-gradient(135deg, ${film.amber}, ${film.copper})`,
      boxShadow: '0 0 40px rgba(217,139,63,0.55), inset 0 2px 0 rgba(255,255,255,0.35)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <Icon name={name} size={size * 0.48} />
  </div>
)

export const Card = ({ children, style }) => (
  <div
    style={{
      ...font,
      background: film.card,
      borderRadius: 32,
      boxShadow: '0 40px 100px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.4) inset',
      color: film.ink,
      ...style,
    }}
  >
    {children}
  </div>
)

const Arc = ({ position, opacity }) => (
  <div
    style={{
      position: 'absolute',
      left: '50%',
      width: 2800,
      height: 1500,
      marginLeft: -1400,
      top: position === 'top' ? -1260 : 860,
      borderRadius: '50%',
      background: `radial-gradient(ellipse at center, transparent 60%, ${film.green} 64%, ${film.amber} 67%, ${film.copper} 69.5%, transparent 73%)`,
      filter: 'blur(38px)',
      opacity,
    }}
  />
)

const DIAMONDS = [
  { x: 6, y: 72, d: 0 },
  { x: 21, y: 28, d: 40 },
  { x: 83, y: 14, d: 20 },
  { x: 92, y: 88, d: 70 },
  { x: 63, y: 48, d: 90 },
  { x: 38, y: 92, d: 55 },
]

// One continuous backdrop for the whole film: arc on top for the intro, from the bottom for the outro.
export const Background = ({ topArc, bottomArc, grid }) => {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ background: film.bg, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse 60% 55% at 50% 50%, ${film.bgGlow} 0%, transparent 100%)` }}
      />
      <AbsoluteFill
        style={{
          opacity: grid * 0.9,
          backgroundImage:
            'linear-gradient(rgba(251,247,240,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(251,247,240,0.045) 1px, transparent 1px)',
          backgroundSize: '96px 96px',
          backgroundPosition: `0 ${frame * 0.4}px`,
          maskImage: 'radial-gradient(ellipse at center, black 25%, transparent 75%)',
        }}
      />
      {DIAMONDS.map(({ x, y, d }) => (
        <div
          key={`${x}-${y}`}
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            width: 12,
            height: 12,
            background: film.amber,
            transform: 'rotate(45deg)',
            opacity: grid * (0.25 + 0.35 * Math.abs(Math.sin((frame + d) / 30))),
          }}
        />
      ))}
      <Arc position="top" opacity={topArc} />
      <Arc position="bottom" opacity={bottomArc} />
    </AbsoluteFill>
  )
}

// Blur-in / blur-out wrapper so scenes dissolve into each other like a camera focus pull.
export const SceneShell = ({ duration, children, dir, inFrames = 14, outFrames = 12 }) => {
  const frame = useCurrentFrame()
  const enter = interpolate(frame, [0, inFrames], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) })
  const exit = interpolate(frame, [duration - outFrames, duration], [0, 1], { ...clamp, easing: (t) => t * t })
  const opacity = enter * (1 - exit)
  const blur = (1 - enter) * 14 + exit * 16
  const scale = interpolate(enter, [0, 1], [1.05, 1]) * interpolate(exit, [0, 1], [1, 0.96])
  return (
    <AbsoluteFill style={{ ...font, direction: dir, opacity, filter: `blur(${blur}px)`, transform: `scale(${scale})` }}>
      {children}
    </AbsoluteFill>
  )
}
