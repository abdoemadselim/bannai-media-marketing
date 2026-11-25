import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion'
import { colors } from '../theme'

const SPARKLES = [
  { x: 9, y: 16, size: 14, period: 100, offset: 0 },
  { x: 76, y: 12, size: 12, period: 115, offset: 60 },
  { x: 90, y: 42, size: 16, period: 95, offset: 18 },
  { x: 12, y: 78, size: 11, period: 120, offset: 54 },
  { x: 72, y: 86, size: 9, period: 90, offset: 78 },
]

const Sparkle = ({ x, y, size, period, offset }) => {
  const frame = useCurrentFrame()
  const phase = ((frame + offset) % period) / period
  const glow = Math.sin(phase * Math.PI)
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        background: colors.amber,
        opacity: glow * 0.9,
        transform: `scale(${0.5 + glow * 0.6}) rotate(45deg)`,
        clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)',
      }}
    />
  )
}

export const Ambient = ({ sparkles = true }) => {
  const frame = useCurrentFrame()
  const drift = interpolate(frame, [0, 300], [0, 60])
  return (
    <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(251,247,240,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(251,247,240,0.07) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          backgroundPosition: `0 ${drift}px`,
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: -260 + drift,
          right: -160,
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: 'rgba(217,139,63,0.28)',
          filter: 'blur(110px)',
        }}
      />
      {sparkles && SPARKLES.map((sparkle) => <Sparkle key={`${sparkle.x}-${sparkle.y}`} {...sparkle} />)}
    </AbsoluteFill>
  )
}
