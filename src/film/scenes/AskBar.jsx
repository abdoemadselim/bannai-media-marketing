import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion'
import { useCopy } from '../../LanguageContext'
import { SfxAt } from '../../scenes/SfxAt'
import { FILM_SFX } from '../copy.mjs'
import { clamp, film, Icon, Sparkle, useSpring } from '../ui'

const TYPE_START = 6
const FRAMES_PER_CHAR = 0.55
const CHIP_IN = 50

export const AskBar = () => {
  const frame = useCurrentFrame()
  const { text } = useCopy()
  const t = text.askBar

  const bar = useSpring(0, { damping: 18 })
  const typeEnd = TYPE_START + t.text.length * FRAMES_PER_CHAR
  const clickFrame = Math.round(typeEnd + 4)
  const press = useSpring(clickFrame, { damping: 10, stiffness: 300 })
  const chip = useSpring(CHIP_IN, { damping: 15 })
  const typed = t.text.slice(0, Math.max(0, Math.floor((frame - TYPE_START) / FRAMES_PER_CHAR)))
  const glow = 0.6 + 0.4 * Math.sin(frame / 8)
  const push = interpolate(frame, [0, 90], [0.92, 1.04], clamp)

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', perspective: 1400 }}>
      <SfxAt sfx={FILM_SFX.typing} from={TYPE_START} frames={typeEnd - TYPE_START} volume={0.28} />
      <SfxAt sfx={FILM_SFX.click} from={clickFrame} frames={15} volume={0.55} />
      <SfxAt sfx={FILM_SFX.success} from={CHIP_IN} frames={30} volume={0.4} />
      <Sparkle size={80} style={{ position: 'absolute', insetInlineStart: 220, top: 620, transform: `rotate(${frame}deg) scale(${bar})` }} />
      <Sparkle size={34} style={{ position: 'absolute', insetInlineEnd: 300, top: 300, opacity: glow }} />
      <div style={{ transform: `scale(${push * interpolate(bar, [0, 1], [0.85, 1])})`, opacity: bar, marginTop: -120 }}>
        <div
          style={{
            width: 1400,
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            background: film.card,
            borderRadius: 999,
            padding: '20px 22px',
            boxShadow: `0 0 0 6px rgba(243,181,95,${0.35 * glow}), 0 0 80px rgba(217,139,63,${0.55 * glow})`,
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${film.amber}, ${film.copper})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon name="sparkle" size={38} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: film.copper }}>{t.label}</div>
            <div style={{ fontSize: 38, color: film.ink, whiteSpace: 'nowrap' }}>
              {typed}
              {frame < clickFrame && <span style={{ color: film.copper }}>|</span>}
            </div>
          </div>
          <div
            style={{
              background: film.gradient,
              color: '#fff',
              fontSize: 32,
              fontWeight: 700,
              padding: '22px 42px',
              borderRadius: 999,
              transform: `scale(${frame >= clickFrame ? interpolate(press, [0, 0.5, 1], [1, 0.88, 1]) : 1})`,
            }}
          >
            ✦ {t.button}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 34 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              width: 620,
              padding: '22px 28px',
              borderRadius: 24,
              background: 'rgba(251,247,240,0.92)',
              boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
              opacity: chip,
              transform: `translateY(${interpolate(chip, [0, 1], [-60, 0])}px) rotateX(${interpolate(chip, [0, 1], [-50, 8])}deg) rotateZ(${interpolate(chip, [0, 1], [0, -2])}deg)`,
            }}
          >
            <div style={{ width: 56, height: 56, borderRadius: 16, background: `linear-gradient(135deg, ${film.amber}, ${film.copper})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="search" size={30} />
            </div>
            <div style={{ fontSize: 34, fontWeight: 700, color: film.ink, flex: 1 }}>{t.chip}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#2f7a4c', background: '#dff1e5', padding: '8px 18px', borderRadius: 999 }}>
              ✓ {t.ready}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}
