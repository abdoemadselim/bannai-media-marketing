import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Headline } from '../../components/Headline'
import { useCopy } from '../../LanguageContext'
import { SfxAt } from '../../scenes/SfxAt'
import { colors } from '../../theme'
import { AppWindow, clamp, ScoreRing } from '../components'
import { SEO_SFX } from '../copy.mjs'

const SUGGEST_FRAME = 26
const FILL_START = 50
const SAVE_FRAME = 152
const SAVED_FRAME = 158
const SCORE_FROM = 32
const SCORE_TO = 96

// Each field types in after the previous one, at its own speed (frames per character).
const schedule = (values) => {
  let at = FILL_START
  return values.map(([value, speed]) => {
    const start = at
    const end = start + value.length * speed
    at = end + 3
    return { start, end, speed }
  })
}

const typed = (value, { start, speed }, frame) => value.slice(0, Math.max(0, Math.floor((frame - start) / speed)))

const Field = ({ label, value, max, active, ltr, lines = 1 }) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: colors.mutedInk, marginBottom: 8 }}>
      <span style={{ fontWeight: 700 }}>{label}</span>
      {max && (
        <span style={{ direction: 'ltr', color: value.length ? colors.brandHover : colors.mutedInk, fontWeight: 700 }}>
          {value.length}/{max}
        </span>
      )}
    </div>
    <div
      style={{
        background: colors.white,
        borderRadius: 14,
        border: `3px solid ${active ? colors.copper : 'rgba(30,58,42,0.1)'}`,
        padding: '12px 18px',
        fontSize: 25,
        lineHeight: 1.45,
        color: colors.ink,
        minHeight: 36 * lines + 30,
        direction: ltr ? 'ltr' : undefined,
        textAlign: ltr ? 'left' : undefined,
      }}
    >
      {value}
      {active && <span style={{ color: colors.copper }}>|</span>}
    </div>
  </div>
)

export const OptimizeScene = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { text, dir, locale } = useCopy()
  const o = text.optimize
  const [titleT, descT, slugT] = schedule([
    [o.title, 0.6],
    [o.description, 0.45],
    [o.slug, 0.8],
  ])
  const title = typed(o.title, titleT, frame)
  const description = typed(o.description, descT, frame)
  const slug = typed(o.slug, slugT, frame)
  const activeField = [titleT, descT, slugT].findIndex((t) => frame >= t.start && frame < t.end)

  const windowIn = spring({ frame: frame - 6, fps, config: { damping: 16 } })
  const suggestPress = spring({ frame: frame - SUGGEST_FRAME, fps, config: { damping: 10, stiffness: 300 } })
  const shimmer = interpolate(frame, [SUGGEST_FRAME + 4, FILL_START, FILL_START + 10], [0, 1, 0], clamp)
  const savePress = spring({ frame: frame - SAVE_FRAME, fps, config: { damping: 10, stiffness: 300 } })
  const toast = spring({ frame: frame - SAVED_FRAME, fps, config: { damping: 12 } })
  const score = interpolate(frame, [SAVED_FRAME, SAVED_FRAME + 34], [SCORE_FROM, SCORE_TO], {
    ...clamp,
    easing: (t) => 1 - Math.pow(1 - t, 3),
  })
  const scorePop = spring({ frame: frame - SAVED_FRAME - 30, fps, config: { damping: 8, stiffness: 200 } })

  return (
    <AbsoluteFill style={{ background: colors.cream, alignItems: 'center', direction: dir }}>
      <SfxAt sfx={SEO_SFX.click} from={SUGGEST_FRAME} frames={15} volume={0.6} />
      <SfxAt sfx={SEO_SFX.sparkle} from={SUGGEST_FRAME + 3} frames={40} volume={0.5} />
      <SfxAt sfx={SEO_SFX.typing} from={FILL_START} frames={slugT.end - FILL_START} volume={0.3} />
      <SfxAt sfx={SEO_SFX.click} from={SAVE_FRAME} frames={15} volume={0.6} />
      <SfxAt sfx={SEO_SFX.success} from={SAVED_FRAME} frames={30} volume={0.5} />
      <SfxAt sfx={SEO_SFX.rise} from={SAVED_FRAME + 2} frames={45} volume={0.3} />
      <Headline lines={o.headline} accent={o.accent} accentColor={colors.copper} color={colors.ink} style={{ marginTop: 110 }} />
      <AppWindow name={text.app.name} tabs={text.app.tabs} activeTab={1} progress={windowIn} top={385}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 20 }}>
          <div style={{ background: colors.white, borderRadius: 999, transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, scorePop))})` }}>
            <ScoreRing score={score} size={100} stroke={10} locale={locale} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, color: colors.ink }}>🧴 {o.product}</div>
          <div
            style={{
              marginInlineStart: 'auto',
              background: colors.copper,
              color: colors.cream,
              fontSize: 24,
              fontWeight: 700,
              padding: '14px 22px',
              borderRadius: 16,
              boxShadow: `0 0 ${30 * shimmer}px rgba(243,181,95,${0.9 * shimmer})`,
              transform: `scale(${frame >= SUGGEST_FRAME ? interpolate(suggestPress, [0, 0.5, 1], [1, 0.9, 1]) : 1})`,
            }}
          >
            {o.suggest}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'relative' }}>
          <Field label={o.fields.title} value={title} max={70} active={activeField === 0} />
          <Field label={o.fields.description} value={description} max={160} active={activeField === 1} lines={2} />
          <Field label={o.fields.slug} value={`/${slug}`} active={activeField === 2} ltr />
          <div
            style={{
              position: 'absolute',
              inset: -6,
              borderRadius: 18,
              background: `linear-gradient(100deg, transparent 20%, rgba(243,181,95,0.45) 50%, transparent 80%)`,
              backgroundSize: '200% 100%',
              backgroundPosition: `${interpolate(frame, [SUGGEST_FRAME, FILL_START + 10], [150, -50], clamp)}% 0`,
              opacity: shimmer,
            }}
          />
        </div>
        <div style={{ marginTop: 20, background: colors.white, borderRadius: 18, padding: '18px 22px' }}>
          <div style={{ fontSize: 20, color: colors.mutedInk, fontWeight: 700, marginBottom: 8 }}>{o.googlePreview}</div>
          <div style={{ fontSize: 20, color: '#4d5156', direction: 'ltr', textAlign: dir === 'rtl' ? 'right' : 'left' }}>
            {o.domain} › {slug || '…'}
          </div>
          <div style={{ fontSize: 28, color: '#1a0dab', fontWeight: 500, marginTop: 4, minHeight: 38 }}>{title || o.product}</div>
          <div style={{ fontSize: 21, color: '#4d5156', lineHeight: 1.45, minHeight: 60 }}>{description}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 20 }}>
          <div
            style={{
              background: colors.brand,
              color: colors.cream,
              fontSize: 28,
              fontWeight: 700,
              padding: '16px 34px',
              borderRadius: 16,
              opacity: frame >= slugT.end ? 1 : 0.45,
              transform: `scale(${frame >= SAVE_FRAME ? interpolate(savePress, [0, 0.5, 1], [1, 0.9, 1]) : 1})`,
            }}
          >
            {o.save}
          </div>
          <div
            style={{
              background: colors.copperSoft,
              color: colors.brandHover,
              fontSize: 26,
              fontWeight: 700,
              padding: '14px 24px',
              borderRadius: 999,
              opacity: toast,
              transform: `scale(${toast})`,
            }}
          >
            {o.saved}
          </div>
        </div>
      </AppWindow>
    </AbsoluteFill>
  )
}
