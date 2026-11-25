import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Headline } from '../../components/Headline'
import { useCopy } from '../../LanguageContext'
import { SfxAt } from '../../scenes/SfxAt'
import { colors } from '../../theme'
import { AppWindow, clamp, ScoreRing, scoreColor } from '../components'
import { SEO_SFX } from '../copy.mjs'

const COUNT_START = 22
const COUNT_FRAMES = 40
const fixFrame = (i) => 64 + i * 8
const CLICK_FRAME = 118

const ease = (t) => 1 - Math.pow(1 - t, 3)

export const HealthScene = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { text, dir, locale } = useCopy()
  const { headline, accent, scoreLabel, score, stats, fixTitle, fixes, fix } = text.health

  const windowIn = spring({ frame: frame - 6, fps, config: { damping: 16 } })
  const count = interpolate(frame, [COUNT_START, COUNT_START + COUNT_FRAMES], [0, 1], { ...clamp, easing: ease })
  const press = spring({ frame: frame - CLICK_FRAME, fps, config: { damping: 10, stiffness: 300 } })

  return (
    <AbsoluteFill style={{ background: colors.cream, alignItems: 'center', direction: dir }}>
      <SfxAt sfx={SEO_SFX.rise} from={COUNT_START} frames={45} volume={0.3} />
      {fixes.map((item, i) => (
        <SfxAt key={item.name} sfx={SEO_SFX.pop} from={fixFrame(i)} frames={15} volume={0.25} />
      ))}
      <SfxAt sfx={SEO_SFX.click} from={CLICK_FRAME} frames={15} volume={0.6} />
      <Headline lines={headline} accent={accent} accentColor={colors.copper} color={colors.ink} style={{ marginTop: 110 }} />
      <AppWindow name={text.app.name} tabs={text.app.tabs} activeTab={0} progress={windowIn}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <div style={{ background: colors.white, borderRadius: 26, padding: 20 }}>
            <ScoreRing score={score * count} size={230} stroke={22} label={scoreLabel} locale={locale} />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {stats.map((stat) => (
              <div
                key={stat.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: colors.cream,
                  borderRadius: 18,
                  padding: '16px 24px',
                }}
              >
                <div style={{ fontSize: 28, color: colors.mutedInk }}>{stat.label}</div>
                <div style={{ fontSize: 40, fontWeight: 900, color: colors.copper }}>
                  {Math.round(stat.value * count).toLocaleString(locale)}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 30, fontWeight: 700, color: colors.ink, margin: '28px 4px 14px' }}>{fixTitle}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {fixes.map((item, i) => {
            const rowIn = spring({ frame: frame - fixFrame(i), fps, config: { damping: 14 } })
            const highlighted = i === 0 && frame >= CLICK_FRAME
            return (
              <div
                key={item.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  background: colors.cream,
                  borderRadius: 18,
                  padding: '14px 20px',
                  border: `3px solid ${highlighted ? colors.copper : 'transparent'}`,
                  opacity: rowIn,
                  transform: `translateY(${interpolate(rowIn, [0, 1], [24, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 14,
                    background: colors.sand,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 32,
                  }}
                >
                  {item.icon}
                </div>
                <div style={{ fontSize: 30, fontWeight: 700, color: colors.ink, flex: 1 }}>{item.name}</div>
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 900,
                    color: colors.cream,
                    background: scoreColor(item.score),
                    padding: '6px 16px',
                    borderRadius: 999,
                  }}
                >
                  {item.score.toLocaleString(locale)}
                </div>
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 700,
                    color: colors.cream,
                    background: colors.brand,
                    padding: '10px 24px',
                    borderRadius: 14,
                    transform: `scale(${i === 0 && frame >= CLICK_FRAME ? interpolate(press, [0, 0.5, 1], [1, 0.9, 1]) : 1})`,
                  }}
                >
                  {fix}
                </div>
              </div>
            )
          })}
        </div>
      </AppWindow>
    </AbsoluteFill>
  )
}
