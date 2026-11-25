import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { useCopy } from '../../LanguageContext'
import { SfxAt } from '../../scenes/SfxAt'
import { FILM_SFX } from '../copy.mjs'
import { Card, clamp, film, GradientText, rise, Sparkle, useSpring } from '../ui'

const ACCENT_IN = 14
const REST_IN = 46
const CARD_IN = 64
const TYPE_START = 78
const FRAMES_PER_CHAR = 1.3
const USER_IN = 122
const REPLY_IN = 146

export const Intro = () => {
  const frame = useCurrentFrame()
  const { text } = useCopy()
  const t = text.intro

  const logo = useSpring(2)
  const accent = useSpring(ACCENT_IN, { damping: 18 })
  const rest = useSpring(REST_IN, { damping: 20 })
  const card = useSpring(CARD_IN, { damping: 18 })
  const typeEnd = TYPE_START + t.typed.length * FRAMES_PER_CHAR
  const clickFrame = Math.round(typeEnd + 6)
  const press = useSpring(clickFrame, { damping: 10, stiffness: 300 })
  const user = useSpring(USER_IN, { damping: 14 })
  const reply = useSpring(REPLY_IN, { damping: 14 })
  const typed = t.typed.slice(0, Math.max(0, Math.floor((frame - TYPE_START) / FRAMES_PER_CHAR)))
  const headlineY = interpolate(card, [0, 1], [150, 0])

  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <SfxAt sfx={FILM_SFX.riser} from={0} frames={75} volume={0.45} />
      <SfxAt sfx={FILM_SFX.whoosh} from={REST_IN - 4} frames={24} volume={0.35} />
      <SfxAt sfx={FILM_SFX.pop} from={CARD_IN} frames={15} volume={0.3} />
      <SfxAt sfx={FILM_SFX.typing} from={TYPE_START} frames={typeEnd - TYPE_START} volume={0.3} />
      <SfxAt sfx={FILM_SFX.click} from={clickFrame} frames={15} volume={0.55} />
      <SfxAt sfx={FILM_SFX.pop} from={USER_IN} frames={15} volume={0.3} />
      <SfxAt sfx={FILM_SFX.sparkle} from={REPLY_IN - 2} frames={40} volume={0.45} />

      <Sparkle
        size={70}
        style={{
          position: 'absolute',
          top: 150,
          insetInlineEnd: 260,
          opacity: logo,
          transform: `scale(${logo}) rotate(${frame * 0.6}deg)`,
        }}
      />
      <div style={{ marginTop: 70, transform: `translateY(${headlineY}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Img src={staticFile('logo-light.svg')} style={{ height: 150, ...rise(logo, 20) }} />
        <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 26, fontSize: 104, fontWeight: 700, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
          {(text.dir === 'rtl' ? ['rest', 'accent'] : ['accent', 'rest']).map((part) =>
            part === 'accent' ? (
              <div key="accent" style={{ ...rise(accent, 30) }}>
                <GradientText>{t.accent}</GradientText>
              </div>
            ) : (
              <div
                key="rest"
                style={{ maxWidth: interpolate(rest, [0, 1], [0, 1100]), overflow: 'hidden', color: film.card, opacity: rest }}
              >
                <span style={{ [text.dir === 'rtl' ? 'paddingInlineEnd' : 'paddingInlineStart']: 28, display: 'inline-block' }}>
                  {t.rest}
                </span>
              </div>
            ),
          )}
        </div>
      </div>

      <Card style={{ position: 'absolute', top: 500, width: 1120, padding: 30, ...rise(card, 80) }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            background: film.cardMuted,
            borderRadius: 22,
            padding: '14px 14px 14px 26px',
            paddingInlineStart: 26,
            paddingInlineEnd: 14,
            fontSize: 32,
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={film.muted} strokeWidth="2.4" strokeLinecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <div style={{ flex: 1, color: film.ink }}>
            {typed}
            {frame < clickFrame && <span style={{ color: film.copper }}>|</span>}
          </div>
          <div
            style={{
              background: film.gradient,
              color: '#fff',
              fontWeight: 700,
              fontSize: 26,
              padding: '14px 26px',
              borderRadius: 16,
              transform: `scale(${frame >= clickFrame ? interpolate(press, [0, 0.5, 1], [1, 0.9, 1]) : 1})`,
            }}
          >
            ✦ {t.ask}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 24, ...rise(user, 20) }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: film.green,
              color: '#fff',
              fontSize: 26,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {text.dir === 'rtl' ? 'م' : 'M'}
          </div>
          <div style={{ background: film.cardMuted, borderRadius: 18, padding: '14px 22px', fontSize: 30 }}>{t.user}</div>
        </div>
        <div style={{ height: 2, background: film.cardMuted, margin: '24px 0', opacity: reply }} />
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18, minHeight: 90, ...rise(reply, 20) }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: '#fdeedb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkle size={30} glow={false} style={{ transform: `rotate(${interpolate(frame, [REPLY_IN, REPLY_IN + 30], [0, 180], clamp)}deg)` }} />
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 700 }}>{t.replyTitle}</div>
            <div style={{ fontSize: 28, color: film.muted, marginTop: 4 }}>{t.replyDetail}</div>
          </div>
        </div>
      </Card>
    </AbsoluteFill>
  )
}
