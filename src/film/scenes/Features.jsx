import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion'
import { useCopy } from '../../LanguageContext'
import { SfxAt } from '../../scenes/SfxAt'
import { FILM_SFX } from '../copy.mjs'
import { Card, clamp, film, GradientText, IconTile, rise, Sparkle, useSpring } from '../ui'

const ease = (t) => 1 - Math.pow(1 - t, 3)
const Pill = ({ children, tone = 'green', style }) => {
  const tones = {
    green: { color: '#2f7a4c', background: '#dff1e5' },
    copper: { color: '#b4651f', background: '#fbe6cf' },
    gradient: { color: '#fff', background: film.gradient },
  }
  return (
    <div style={{ fontSize: 24, fontWeight: 700, padding: '8px 18px', borderRadius: 999, whiteSpace: 'nowrap', ...tones[tone], ...style }}>
      {children}
    </div>
  )
}

const Avatar = ({ letter, color = film.green, size = 64 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: color,
      color: '#fff',
      fontSize: size * 0.42,
      fontWeight: 700,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      boxShadow: '0 0 0 4px #fff',
    }}
  >
    {letter}
  </div>
)

const AiAvatar = ({ size = 64 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: `linear-gradient(135deg, ${film.amber}, ${film.copper})`,
      boxShadow: '0 0 30px rgba(217,139,63,0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <Sparkle size={size * 0.45} glow={false} style={{ background: '#fff' }} />
  </div>
)

// 01 · SEO Studio — score climbs, then the product shows up on page one.
const SeoBody = ({ f, locale }) => {
  const frame = useCurrentFrame()
  const card = useSpring(8)
  const serp = useSpring(44, { damping: 14 })
  const badge = useSpring(40, { damping: 10, stiffness: 200 })
  const score = interpolate(frame, [14, 44], [f.from, f.to], { ...clamp, easing: ease })
  return (
    <>
      <SfxAt sfx={FILM_SFX.rise} from={14} frames={40} volume={0.3} />
      <SfxAt sfx={FILM_SFX.success} from={40} frames={30} volume={0.4} />
      <SfxAt sfx={FILM_SFX.pop} from={44} frames={15} volume={0.3} />
      <Card style={{ position: 'absolute', top: 270, left: 460, width: 1000, padding: '38px 44px', ...rise(card, 60) }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 30, color: film.muted }}>{f.label}</div>
          <Pill style={{ transform: `scale(${badge})` }}>{f.badge}</Pill>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 6 }}>
          <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1.05 }}>{Math.round(score).toLocaleString(locale)}</div>
          <div style={{ fontSize: 56, fontWeight: 700, color: film.muted }}>/ {(100).toLocaleString(locale)}</div>
        </div>
        <div style={{ height: 16, borderRadius: 999, background: film.cardMuted, overflow: 'hidden', marginTop: 10 }}>
          <div style={{ width: `${score}%`, height: '100%', background: film.gradient, borderRadius: 999 }} />
        </div>
        <div style={{ display: 'flex', gap: 48, marginTop: 30, fontSize: 30 }}>
          {f.stats.map((s) => (
            <div key={s.label}>
              <b>{s.value}</b> <span style={{ color: film.muted }}>{s.label}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card
        style={{
          position: 'absolute',
          top: 760,
          left: 560,
          width: 800,
          padding: '24px 32px',
          borderRadius: 26,
          opacity: serp,
          transform: `translateY(${interpolate(serp, [0, 1], [60, 0])}px) rotate(${interpolate(serp, [0, 1], [-4, -1.5])}deg)`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 22, color: '#4d5156', direction: 'ltr' }}>{f.serpUrl}</div>
          <Pill tone="gradient">#1 · {f.serpBadge}</Pill>
        </div>
        <div style={{ fontSize: 32, color: '#1a0dab', marginTop: 6, fontWeight: 500 }}>{f.serpTitle}</div>
      </Card>
    </>
  )
}

// 02 · Smart Sales Analyst — ask a question, get a chart.
const AnalystBody = ({ f, locale, dir }) => {
  const frame = useCurrentFrame()
  const q = useSpring(6, { damping: 14 })
  const a = useSpring(26, { damping: 14 })
  const grow = interpolate(frame, [34, 60], [0, 1], { ...clamp, easing: ease })
  const max = Math.max(...f.bars.map((b) => b.value))
  return (
    <>
      <SfxAt sfx={FILM_SFX.pop} from={6} frames={15} volume={0.3} />
      <SfxAt sfx={FILM_SFX.sparkle} from={24} frames={40} volume={0.4} />
      {f.bars.map((b, i) => (
        <SfxAt key={b.label} sfx={FILM_SFX.tick} from={36 + i * 4} frames={10} volume={0.18} />
      ))}
      <div style={{ position: 'absolute', top: 300, left: 440, width: 1040, display: 'flex', flexDirection: 'column', gap: 26, direction: dir }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, ...rise(q, 30) }}>
          <Avatar letter={dir === 'rtl' ? 'م' : 'M'} />
          <div style={{ background: film.card, color: film.ink, fontSize: 34, padding: '18px 28px', borderRadius: 22 }}>{f.question}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, ...rise(a, 40) }}>
          <AiAvatar />
          <Card style={{ flex: 1, padding: '30px 36px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 36 }}>
                <b>{f.answer}</b> <span style={{ color: film.muted }}>{dir === 'rtl' ? '– ' : '· '}{f.answerDetail}</span>
              </div>
              <Pill>{f.badge}</Pill>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 34, height: 300, marginTop: 26, padding: '0 10px' }}>
              {f.bars.map((b, i) => (
                <div key={b.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontSize: 24, fontWeight: 700, opacity: grow }}>{Math.round(b.value * grow).toLocaleString(locale)}</div>
                  <div
                    style={{
                      width: '100%',
                      height: 220 * (b.value / max) * interpolate(frame, [34 + i * 3, 56 + i * 3], [0, 1], { ...clamp, easing: ease }),
                      borderRadius: 14,
                      background: i === 0 ? film.gradient : '#e7dcc8',
                    }}
                  />
                  <div style={{ fontSize: 24, color: film.muted }}>{b.label}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}

// 03 · Loyalty Program — points land on customers, repeat-rate donut fills.
const LoyaltyBody = ({ f, locale }) => {
  const frame = useCurrentFrame()
  const donut = useSpring(16)
  const fill = interpolate(frame, [22, 54], [0, f.donutValue], { ...clamp, easing: ease })
  const r = 120
  const c = 2 * Math.PI * r
  const colorsList = [film.copper, film.green, '#b8862f']
  return (
    <>
      {f.customers.map((cst, i) => (
        <SfxAt key={cst.name} sfx={FILM_SFX.pop} from={8 + i * 9} frames={15} volume={0.3} />
      ))}
      <SfxAt sfx={FILM_SFX.rise} from={22} frames={40} volume={0.25} />
      <div style={{ position: 'absolute', top: 290, insetInlineStart: 220, display: 'flex', flexDirection: 'column', gap: 34 }}>
        {f.customers.map((cst, i) => {
          const p = useSpring(8 + i * 9, { damping: 14 })
          return (
            <div
              key={cst.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                marginInlineStart: i * 90,
                background: film.card,
                borderRadius: 999,
                padding: '16px 34px 16px 16px',
                paddingInlineStart: 16,
                paddingInlineEnd: 34,
                width: 640,
                boxShadow: '0 30px 60px rgba(0,0,0,0.35)',
                ...rise(p, 40),
              }}
            >
              <Avatar letter={cst.name[0]} color={colorsList[i]} size={84} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ fontSize: 32, fontWeight: 700, color: film.ink }}>{cst.name}</div>
                  <Pill tone={i === 0 ? 'copper' : 'green'} style={{ fontSize: 20, padding: '4px 14px' }}>
                    {cst.tag}
                  </Pill>
                </div>
                <div style={{ fontSize: 26, color: film.muted, marginTop: 4 }}>{cst.detail}</div>
              </div>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: `linear-gradient(135deg, ${film.amber}, ${film.copper})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 30 }}>
                ★
              </div>
            </div>
          )
        })}
      </div>
      <Card style={{ position: 'absolute', top: 300, insetInlineEnd: 220, width: 470, padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', ...rise(donut, 50) }}>
        <div style={{ position: 'relative', width: 280, height: 280 }}>
          <svg width={280} height={280} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={140} cy={140} r={r} fill="none" stroke={film.cardMuted} strokeWidth={30} />
            <circle cx={140} cy={140} r={r} fill="none" stroke={film.copper} strokeWidth={30} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - fill / 100)} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 76, fontWeight: 900 }}>{Math.round(fill).toLocaleString(locale)}{locale.startsWith('ar') ? '٪' : '%'}</div>
            <div style={{ fontSize: 24, color: film.muted }}>{f.donutLabel}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 30, marginTop: 24, fontSize: 24, color: film.muted }}>
          <span><span style={{ color: film.copper }}>●</span> {f.legend[0]}</span>
          <span><span style={{ color: '#d9cfbd' }}>●</span> {f.legend[1]}</span>
        </div>
      </Card>
    </>
  )
}

// 04 · Stock Alerts — stock drains, one product flags, a WhatsApp-style alert slides in.
const StockBody = ({ f, locale, dir }) => {
  const frame = useCurrentFrame()
  const card = useSpring(6)
  const toast = useSpring(48, { damping: 13 })
  const drain = interpolate(frame, [14, 42], [0, 1], { ...clamp, easing: ease })
  const flag = useSpring(40, { damping: 10, stiffness: 200 })
  return (
    <>
      <SfxAt sfx={FILM_SFX.thud} from={40} frames={15} volume={0.35} />
      <SfxAt sfx={FILM_SFX.chime} from={48} frames={40} volume={0.45} />
      <Card style={{ position: 'absolute', top: 270, insetInlineStart: 300, width: 960, padding: '34px 40px', ...rise(card, 60) }}>
        <div style={{ fontSize: 34, fontWeight: 700, marginBottom: 16 }}>{f.cardTitle}</div>
        {f.rows.map((row) => {
          const level = interpolate(drain, [0, 1], [row.of * 0.8, row.stock])
          const alert = row.alert && frame >= 40
          return (
            <div
              key={row.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '20px 22px',
                marginTop: 12,
                borderRadius: 20,
                background: alert ? '#fbe6cf' : film.cardMuted,
                border: `3px solid ${alert ? film.copper : 'transparent'}`,
              }}
            >
              <div style={{ width: 330, fontSize: 30, fontWeight: 700 }}>{row.name}</div>
              <div style={{ flex: 1, height: 16, borderRadius: 999, background: '#e2d8c6', overflow: 'hidden' }}>
                <div style={{ width: `${(level / row.of) * 100}%`, height: '100%', borderRadius: 999, background: row.alert ? film.copper : film.green }} />
              </div>
              <div style={{ width: 70, fontSize: 30, fontWeight: 900, textAlign: 'center' }}>{Math.round(level).toLocaleString(locale)}</div>
              {row.alert ? (
                <Pill tone="copper" style={{ transform: `scale(${flag})`, width: 190, textAlign: 'center' }}>
                  {row.days}
                </Pill>
              ) : (
                <div style={{ width: 226, fontSize: 24, color: film.muted, textAlign: 'center' }}>{row.days}</div>
              )}
            </div>
          )
        })}
      </Card>
      <div
        style={{
          position: 'absolute',
          top: 700,
          insetInlineEnd: 200,
          width: 600,
          display: 'flex',
          gap: 18,
          alignItems: 'flex-start',
          background: '#ffffff',
          borderRadius: 26,
          padding: '22px 26px',
          boxShadow: '0 40px 80px rgba(0,0,0,0.5)',
          opacity: toast,
          transform: `translateX(${interpolate(toast, [0, 1], [120, 0]) * (dir === 'rtl' ? -1 : 1)}px) scale(${interpolate(toast, [0, 1], [0.9, 1])})`,
        }}
      >
        <div style={{ width: 60, height: 60, borderRadius: 16, background: '#25d366', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, flexShrink: 0 }}>
          💬
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: film.ink }}>{f.toastTitle}</div>
          <div style={{ fontSize: 26, color: film.muted, marginTop: 4, lineHeight: 1.4 }}>{f.toastText}</div>
          <Pill tone="gradient" style={{ display: 'inline-block', marginTop: 12 }}>
            {f.reorder}
          </Pill>
        </div>
      </div>
    </>
  )
}

// 05 · AI Reports — tilted report card with a drawn chart and an insight banner.
const ReportBody = ({ f }) => {
  const frame = useCurrentFrame()
  const card = useSpring(4, { damping: 18 })
  const banner = useSpring(46, { damping: 14 })
  const draw = interpolate(frame, [16, 50], [0, 1], { ...clamp, easing: ease })
  const up = 'M0,190 C120,180 220,150 330,140 C450,130 520,100 640,80 C760,60 860,40 1040,10'
  const flat = 'M0,110 C150,112 260,118 400,116 C560,114 700,124 840,120 C930,118 990,120 1040,118'
  return (
    <>
      <SfxAt sfx={FILM_SFX.sparkle} from={44} frames={40} volume={0.45} />
      <SfxAt sfx={FILM_SFX.pop} from={20} frames={15} volume={0.25} />
      <div style={{ position: 'absolute', top: 250, left: 380, width: 1160, perspective: 1600 }}>
        <Card
          style={{
            padding: '36px 44px 110px',
            transformOrigin: 'bottom center',
            opacity: card,
            transform: `rotateX(${interpolate(card, [0, 1], [35, 14])}deg) translateY(${interpolate(card, [0, 1], [80, 0])}px)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 36, fontWeight: 700 }}>{f.cardTitle}</div>
            <Pill tone="gradient">{f.badge}</Pill>
          </div>
          <div style={{ display: 'flex', gap: 22, marginTop: 26 }}>
            {f.stats.map((s) => (
              <div key={s.label} style={{ flex: 1, background: film.cardMuted, borderRadius: 20, padding: '20px 24px' }}>
                <div style={{ fontSize: 24, color: film.muted }}>{s.label}</div>
                <div style={{ fontSize: 46, fontWeight: 900, marginTop: 4 }}>{s.value}</div>
              </div>
            ))}
          </div>
          <svg width="1070" height="210" viewBox="0 0 1040 200" style={{ marginTop: 30, overflow: 'visible' }}>
            <path d={flat} fill="none" stroke={film.ink} strokeWidth="5" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - draw} />
            <path d={up} fill="none" stroke={film.copper} strokeWidth="7" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - draw} />
          </svg>
        </Card>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 870,
          left: 420,
          width: 1080,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          background: film.gradient,
          color: '#fff',
          borderRadius: 26,
          padding: '24px 32px',
          fontSize: 30,
          boxShadow: '0 20px 60px rgba(217,139,63,0.5)',
          ...rise(banner, 30),
        }}
      >
        <Sparkle size={34} glow={false} style={{ background: '#fff', flexShrink: 0 }} />
        <div>
          <b>{f.insightStrong}</b> {f.insight}
        </div>
      </div>
    </>
  )
}

const BODIES = [SeoBody, AnalystBody, LoyaltyBody, StockBody, ReportBody]

export const Feature = ({ index }) => {
  const { text, locale, dir } = useCopy()
  const f = text.features[index]
  const total = text.features.length
  const header = useSpring(0, { damping: 18 })
  const Body = BODIES[index]
  const pad = (n) => String(n).padStart(2, '0')
  const label = dir === 'rtl' ? `${pad(index + 1)} / ${pad(total)}`.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : `${pad(index + 1)} / ${pad(total)}`
  const isLast = index === total - 1
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 80, insetInlineStart: 120, display: 'flex', alignItems: 'center', gap: 30, ...rise(header, 24) }}>
        <IconTile name={f.icon} />
        <div>
          <div style={{ fontSize: 26, fontWeight: 700, color: film.amber, letterSpacing: dir === 'rtl' ? 0 : 3 }}>{label}</div>
          <div style={{ fontSize: 76, fontWeight: 700, color: film.card, lineHeight: 1.15 }}>
            {isLast ? <GradientText>{f.title}</GradientText> : f.title}
          </div>
        </div>
      </div>
      <Body f={f} locale={locale} dir={dir} />
    </AbsoluteFill>
  )
}
