import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Headline } from '../../components/Headline'
import { useCopy } from '../../LanguageContext'
import { SfxAt } from '../../scenes/SfxAt'
import { colors, font } from '../../theme'
import { clamp, ScoreRing } from '../components'
import { SEO_SFX } from '../copy.mjs'

const startFrame = (i) => 24 + i * 24
const doneFrame = (i) => startFrame(i) + 24

const Status = ({ index }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const done = frame >= doneFrame(index)
  const started = frame >= startFrame(index)
  const pop = spring({ frame: frame - doneFrame(index), fps, config: { damping: 10, stiffness: 220 } })
  const base = { width: 38, height: 38, borderRadius: '50%', flexShrink: 0 }
  if (done) {
    return (
      <div
        style={{
          ...base,
          background: colors.brandHover,
          color: colors.cream,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
          fontWeight: 700,
          transform: `scale(${pop})`,
        }}
      >
        ✓
      </div>
    )
  }
  return (
    <div
      style={{
        ...base,
        border: `4px solid ${started ? colors.copperSoft : colors.sand}`,
        borderTopColor: started ? colors.copper : colors.sand,
        transform: `rotate(${frame * 14}deg)`,
      }}
    />
  )
}

// Fades a skeleton block into the real element once the matching build step finishes.
const Reveal = ({ step, skeleton, children }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const shown = spring({ frame: frame - doneFrame(step), fps, config: { damping: 14 } })
  const shimmer = 0.55 + 0.25 * Math.sin(frame / 6 + step)
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ opacity: (1 - shown) * shimmer }}>{skeleton}</div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: shown,
          transform: `scale(${interpolate(shown, [0, 1], [0.92, 1])})`,
        }}
      >
        {children}
      </div>
    </div>
  )
}

const Block = ({ height, width = '100%', radius = 14 }) => (
  <div style={{ height, width, borderRadius: radius, background: '#e4dccd' }} />
)

const MiniPreview = ({ appName, rows, locale }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <Reveal step={3} skeleton={<Block height={56} />}>
      <div
        style={{
          height: 56,
          borderRadius: 14,
          background: colors.brand,
          color: colors.cream,
          fontSize: 24,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          padding: '0 18px',
        }}
      >
        🔎 {appName}
      </div>
    </Reveal>
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Reveal step={1} skeleton={<Block height={150} width={150} radius={999} />}>
        <div style={{ background: colors.white, borderRadius: 999 }}>
          <ScoreRing score={64} size={150} stroke={14} locale={locale} />
        </div>
      </Reveal>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[23, 31, 57].map((value) => (
          <Reveal key={value} step={1} skeleton={<Block height={40} />}>
            <div
              style={{
                height: 40,
                borderRadius: 12,
                background: colors.white,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 14px',
                fontSize: 22,
                fontWeight: 700,
                color: colors.copper,
              }}
            >
              <Block height={10} width="50%" />
              {value.toLocaleString(locale)}
            </div>
          </Reveal>
        ))}
      </div>
    </div>
    {rows.map((row) => (
      <Reveal key={row.name} step={0} skeleton={<Block height={54} />}>
        <div
          style={{
            height: 54,
            borderRadius: 12,
            background: colors.white,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '0 14px',
            fontSize: 22,
            color: colors.ink,
            whiteSpace: 'nowrap',
          }}
        >
          <span>{row.icon}</span>
          {row.name}
        </div>
      </Reveal>
    ))}
    <Reveal step={2} skeleton={<Block height={54} />}>
      <div
        style={{
          height: 54,
          borderRadius: 12,
          background: colors.copper,
          color: colors.cream,
          fontSize: 22,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        ✨ AI
      </div>
    </Reveal>
  </div>
)

export const BuildScene = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { text, dir, locale } = useCopy()
  const { headline, accent, tasks, noCode, builder, preview } = text.build
  const prompt = text.describe.prompt
  const rows = text.health.fixes

  const windowIn = spring({ frame: frame - 6, fps, config: { damping: 16 } })
  const progress = interpolate(frame, [startFrame(0), doneFrame(tasks.length - 1)], [0, 1], clamp)
  const badge = spring({ frame: frame - doneFrame(tasks.length - 1) - 6, fps, config: { damping: 12 } })

  return (
    <AbsoluteFill style={{ background: colors.sand, alignItems: 'center', direction: dir }}>
      {tasks.map((task, i) => (
        <SfxAt key={task} sfx={SEO_SFX.tick} from={doneFrame(i)} frames={15} volume={0.4} />
      ))}
      <SfxAt sfx={SEO_SFX.chime} from={doneFrame(tasks.length - 1) + 6} frames={40} volume={0.35} />
      <Headline lines={headline} accent={accent} accentColor={colors.copper} color={colors.ink} style={{ marginTop: 110 }} />
      <div
        style={{
          ...font,
          position: 'absolute',
          top: 410,
          width: 980,
          borderRadius: 30,
          background: colors.cream,
          boxShadow: '0 30px 70px rgba(30,58,42,0.16)',
          overflow: 'hidden',
          opacity: windowIn,
          transform: `translateY(${interpolate(windowIn, [0, 1], [60, 0])}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '18px 26px',
            borderBottom: `2px solid ${colors.sand}`,
            fontSize: 24,
            fontWeight: 700,
            color: colors.ink,
          }}
        >
          {['#e2735b', '#f3b55f', '#4a8a64'].map((dot) => (
            <span key={dot} style={{ width: 14, height: 14, borderRadius: '50%', background: dot }} />
          ))}
          <span style={{ marginInlineStart: 12 }}>{builder}</span>
          <span style={{ marginInlineStart: 'auto', color: colors.mutedInk, fontWeight: 500 }}>{preview}</span>
        </div>
        <div style={{ display: 'flex', minHeight: 600 }}>
          <div style={{ width: 460, padding: 26, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div
              style={{
                alignSelf: 'flex-end',
                background: colors.brand,
                color: colors.cream,
                fontSize: 24,
                lineHeight: 1.45,
                padding: '16px 20px',
                borderRadius: 20,
                borderEndEndRadius: 6,
              }}
            >
              {prompt}
            </div>
            {tasks.map((task, i) => (
              <div
                key={task}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  fontSize: 25,
                  color: frame >= startFrame(i) ? colors.ink : colors.mutedInk,
                  opacity: frame >= startFrame(i) ? 1 : 0.35,
                }}
              >
                <Status index={i} />
                {task}
              </div>
            ))}
            <div style={{ marginTop: 'auto', height: 12, borderRadius: 999, background: colors.sand, overflow: 'hidden' }}>
              <div style={{ width: `${progress * 100}%`, height: '100%', background: colors.brand, borderRadius: 999 }} />
            </div>
          </div>
          <div style={{ flex: 1, padding: 22, background: colors.sand, margin: 14, borderRadius: 22 }}>
            <MiniPreview appName={text.app.name} rows={rows} locale={locale} />
          </div>
        </div>
      </div>
      <div
        style={{
          ...font,
          position: 'absolute',
          top: 1150,
          background: colors.copperSoft,
          color: colors.copper,
          fontSize: 34,
          fontWeight: 700,
          padding: '14px 34px',
          borderRadius: 999,
          opacity: badge,
          transform: `scale(${badge})`,
        }}
      >
        {noCode}
      </div>
    </AbsoluteFill>
  )
}
