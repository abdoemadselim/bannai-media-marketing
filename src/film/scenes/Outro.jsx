import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { useCopy } from '../../LanguageContext'
import { SfxAt } from '../../scenes/SfxAt'
import { FILM_SFX } from '../copy.mjs'
import { clamp, film, rise, Sparkle, useSpring } from '../ui'

const STAR_IN = 4
const LOGO_IN = 50
const CTA_IN = 76
const FOOTER_IN = 92

export const Outro = () => {
  const frame = useCurrentFrame()
  const { text } = useCopy()
  const t = text.outro

  const star = useSpring(STAR_IN, { damping: 12 })
  const starFly = interpolate(frame, [LOGO_IN - 12, LOGO_IN + 6], [0, 1], { ...clamp, easing: (x) => x * x })
  const logo = useSpring(LOGO_IN, { damping: 13 })
  const tagline = useSpring(LOGO_IN + 10, { damping: 18 })
  const cta = useSpring(CTA_IN, { damping: 11 })
  const footer = useSpring(FOOTER_IN, { damping: 18 })
  const pulse = 1 + 0.08 * Math.sin(frame / 5)

  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <SfxAt sfx={FILM_SFX.sparkle} from={STAR_IN} frames={40} volume={0.45} />
      <SfxAt sfx={FILM_SFX.impact} from={LOGO_IN - 2} frames={75} volume={0.6} />
      <SfxAt sfx={FILM_SFX.pop} from={CTA_IN} frames={15} volume={0.3} />

      <Sparkle
        size={110}
        style={{
          position: 'absolute',
          top: 480,
          left: 905,
          opacity: star * (1 - starFly),
          transform: `translate(${starFly * 420}px, ${starFly * -330}px) scale(${star * pulse * interpolate(starFly, [0, 1], [1, 0.45])}) rotate(${frame * 2}deg)`,
        }}
      />
      <Sparkle
        size={60}
        style={{ position: 'absolute', top: 140, left: 1340, opacity: starFly, transform: `scale(${starFly * pulse}) rotate(${frame}deg)` }}
      />
      <div style={{ marginTop: 160, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Img
          src={staticFile('logo-light.svg')}
          style={{ height: 220, opacity: logo, transform: `scale(${interpolate(logo, [0, 1], [0.8, 1])})` }}
        />
        <div style={{ fontSize: 56, fontWeight: 700, color: film.card, marginTop: 30, ...rise(tagline, 20) }}>{t.tagline}</div>
        <div
          style={{
            marginTop: 56,
            background: film.gradient,
            color: '#fff',
            fontSize: 42,
            fontWeight: 700,
            padding: '24px 64px',
            borderRadius: 22,
            boxShadow: '0 0 60px rgba(217,139,63,0.55)',
            transform: `scale(${cta})`,
          }}
        >
          {t.button}
        </div>
        <div style={{ marginTop: 50, fontSize: 32, color: 'rgba(251,247,240,0.8)', display: 'flex', gap: 18, ...rise(footer, 16) }}>
          <span>{t.footer}</span>
          <span style={{ color: film.amber }}>·</span>
          <span style={{ direction: 'ltr', fontWeight: 700, color: film.card }}>{t.site}</span>
        </div>
      </div>
    </AbsoluteFill>
  )
}
