import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Headline } from '../components/Headline'
import { SFX } from '../copy.mjs'
import { useCopy } from '../LanguageContext'
import { colors, font } from '../theme'
import { SfxAt } from './SfxAt'

const COUNT_START = 30
const COUNT_FRAMES = 40
const INSIGHT_FRAME = 82

const StatCard = ({ stat, locale }) => {
  const frame = useCurrentFrame()
  const value = Math.round(
    interpolate(frame, [COUNT_START, COUNT_START + COUNT_FRAMES], [0, stat.value], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: (t) => 1 - Math.pow(1 - t, 3),
    }),
  )
  return (
    <div style={{ flex: 1, background: colors.cream, borderRadius: 22, padding: '24px 24px' }}>
      <div style={{ fontSize: 26, color: colors.mutedInk }}>{stat.label}</div>
      <div style={{ fontSize: 44, fontWeight: 700, color: colors.ink, marginTop: 6 }}>
        {stat.prefix || ''}
        {value.toLocaleString(locale)}
        {stat.suffix || ''}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: colors.brandHover, marginTop: 4 }}>{stat.delta}</div>
    </div>
  )
}

export const ResultScene = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { text, dir, locale } = useCopy()
  const { headline, accent, appName, live, sources, stats, insight } = text.result

  const windowIn = spring({ frame: frame - 8, fps, config: { damping: 16 } })
  const insightIn = spring({ frame: frame - INSIGHT_FRAME, fps, config: { damping: 14 } })
  const livePulse = 0.55 + 0.45 * Math.abs(Math.sin(frame / 10))

  return (
    <AbsoluteFill style={{ background: colors.cream, alignItems: 'center', direction: dir }}>
      {sources.map((source, i) => (
        <SfxAt key={source} sfx={SFX.pop} from={18 + i * 6} frames={15} volume={0.25} />
      ))}
      <SfxAt sfx={SFX.chime} from={INSIGHT_FRAME} frames={40} volume={0.45} />
      <Headline
        lines={headline}
        accent={accent}
        accentColor={colors.copper}
        color={colors.ink}
        style={{ marginTop: 110 }}
      />
      <div
        style={{
          ...font,
          position: 'absolute',
          top: 420,
          width: 960,
          borderRadius: 30,
          background: colors.white,
          border: '2px solid rgba(30,58,42,0.12)',
          boxShadow: '0 30px 80px rgba(30,58,42,0.16)',
          overflow: 'hidden',
          opacity: windowIn,
          transform: `translateY(${interpolate(windowIn, [0, 1], [70, 0])}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '22px 30px',
            background: colors.brand,
            color: colors.cream,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 700 }}>{appName}</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 24,
              fontWeight: 700,
              background: 'rgba(251,247,240,0.14)',
              padding: '8px 18px',
              borderRadius: 999,
            }}
          >
            <span
              style={{ width: 12, height: 12, borderRadius: '50%', background: colors.amber, opacity: livePulse }}
            />
            {live}
          </div>
        </div>
        <div style={{ padding: 30, background: colors.sand }}>
          <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
            {sources.map((source, i) => {
              const chipIn = spring({ frame: frame - 18 - i * 6, fps, config: { damping: 12 } })
              return (
                <div
                  key={source}
                  style={{
                    fontSize: 26,
                    fontWeight: 700,
                    color: colors.brandHover,
                    background: colors.cream,
                    padding: '10px 20px',
                    borderRadius: 999,
                    opacity: chipIn,
                    transform: `scale(${chipIn})`,
                  }}
                >
                  ✓ {source}
                </div>
              )
            })}
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            {stats.map((stat) => (
              <StatCard key={stat.label} stat={stat} locale={locale} />
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              marginTop: 22,
              background: colors.cream,
              borderRadius: 22,
              padding: '22px 24px',
              borderInlineStart: `6px solid ${colors.copper}`,
              opacity: insightIn,
              transform: `translateY(${interpolate(insightIn, [0, 1], [30, 0])}px)`,
            }}
          >
            <div style={{ fontSize: 40 }}>{insight.icon}</div>
            <div style={{ flex: 1, fontSize: 30, color: colors.ink, lineHeight: 1.4 }}>{insight.text}</div>
            <div
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: colors.cream,
                background: colors.copper,
                padding: '12px 22px',
                borderRadius: 14,
                whiteSpace: 'nowrap',
              }}
            >
              {insight.action}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}
