import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { font } from '../theme'

export const Headline = ({ lines, color, accent, accentColor, delay = 0, style }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  return (
    <div style={{ ...font, fontWeight: 700, fontSize: 88, lineHeight: 1.25, textAlign: 'center', color, ...style }}>
      {lines.map((line, i) => {
        const progress = spring({ frame: frame - delay - i * 6, fps, config: { damping: 18 } })
        return (
          <div
            key={line}
            style={{ opacity: progress, transform: `translateY(${interpolate(progress, [0, 1], [40, 0])}px)` }}
          >
            {accent && line.includes(accent) ? (
              <>
                {line.replace(accent, '')}
                <span style={{ color: accentColor }}>{accent}</span>
              </>
            ) : (
              line
            )}
          </div>
        )
      })}
    </div>
  )
}
