import { AbsoluteFill, Img, staticFile } from 'remotion'
import { colors } from '../theme'
import { posterCopy } from './copy.mjs'

export const POSTER_W = 1080
export const POSTER_H = 1350

const PAD = 72

const TAJAWAL = { Regular: 400, Medium: 500, Bold: 700, ExtraBold: 800, Black: 900 }
const tajawalFaces = Object.entries(TAJAWAL)
  .map(
    ([name, weight]) =>
      `@font-face { font-family: 'Tajawal'; src: url('${staticFile(`fonts/Tajawal-${name}.ttf`)}') format('truetype'); font-weight: ${weight}; }`,
  )
  .join('\n')
const PosterFonts = () => <style>{tajawalFaces}</style>
const font = { fontFamily: "'Tajawal', sans-serif" }

const SparkleIcon = ({ size = 26, color = colors.amber, filled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path
      d="M12 1 C12.8 8.2 15.8 11.2 23 12 C15.8 12.8 12.8 15.8 12 23 C11.2 15.8 8.2 12.8 1 12 C8.2 11.2 11.2 8.2 12 1 Z"
      fill={filled ? color : 'none'}
      stroke={color}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </svg>
)

const card = {
  background: colors.white,
  borderRadius: 28,
  boxShadow: '0 30px 80px rgba(8,22,14,0.35), 0 4px 14px rgba(8,22,14,0.12)',
}

/* ---------- background + ribbon ---------- */

const DarkBackdrop = ({ glow = 'end' }) => (
  <>
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, #3f7a57 0%, ${colors.heroMid} 30%, ${colors.brand} 62%, ${colors.brandDark} 100%)`,
      }}
    />
    {/* warm "window light" */}
    <div
      style={{
        position: 'absolute',
        top: 380,
        insetInlineEnd: -260,
        width: 900,
        height: 900,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(243,181,95,0.55) 0%, rgba(217,139,63,0.25) 40%, transparent 70%)',
        filter: 'blur(40px)',
        ...(glow === 'start' ? { insetInlineEnd: 'auto', insetInlineStart: -260 } : {}),
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: -200,
        insetInlineStart: -200,
        width: 700,
        height: 700,
        borderRadius: '50%',
        background: 'rgba(74,138,100,0.45)',
        filter: 'blur(120px)',
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage:
          'linear-gradient(rgba(251,247,240,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(251,247,240,0.06) 1px, transparent 1px)',
        backgroundSize: '72px 72px',
        maskImage: 'radial-gradient(ellipse at 50% 40%, black 20%, transparent 75%)',
      }}
    />
  </>
)

const LightBackdrop = () => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${colors.cream} 0%, ${colors.sand} 100%)` }} />
    <div
      style={{
        position: 'absolute',
        top: -240,
        insetInlineEnd: -240,
        width: 820,
        height: 820,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(243,181,95,0.55) 0%, rgba(244,228,209,0.4) 45%, transparent 70%)',
        filter: 'blur(30px)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        bottom: -300,
        insetInlineStart: -260,
        width: 900,
        height: 900,
        borderRadius: '50%',
        background: 'rgba(74,138,100,0.18)',
        filter: 'blur(120px)',
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage: 'radial-gradient(rgba(30,58,42,0.10) 1.5px, transparent 1.5px)',
        backgroundSize: '28px 28px',
        maskImage: 'radial-gradient(ellipse at 50% 70%, black 10%, transparent 65%)',
      }}
    />
  </>
)

// Ribbon paths are authored for RTL (Arabic) and mirrored for LTR.
const Ribbon = ({ d, dir, width = 62, opacity = 1 }) => (
  <svg
    width={POSTER_W}
    height={POSTER_H}
    viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}
    style={{ position: 'absolute', inset: 0, transform: dir === 'ltr' ? 'scaleX(-1)' : undefined, opacity }}
  >
    <defs>
      <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={colors.amber} />
        <stop offset="55%" stopColor={colors.copper} />
        <stop offset="100%" stopColor="#b8692b" />
      </linearGradient>
    </defs>
    {[].concat(d).map((path) => (
      <path key={path} d={path} fill="none" stroke="url(#ribbon)" strokeWidth={width} strokeLinecap="round" />
    ))}
  </svg>
)

/* ---------- header / footer ---------- */

const Header = ({ c, data, theme }) => {
  const dark = theme === 'dark'
  const fg = dark ? colors.cream : colors.ink
  const accentColor = dark ? colors.amber : colors.copper
  const size = c.dir === 'rtl' ? 92 : 84
  return (
    <div
      style={{
        position: 'absolute',
        top: 64,
        insetInline: PAD,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
      }}
    >
      <Img src={staticFile(dark ? 'logo-light.svg' : 'logo.svg')} style={{ height: 112 }} />
      <div
        style={{
          marginTop: 26,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '13px 22px 7px',
          borderRadius: 999,
          border: `2px solid ${dark ? 'rgba(251,247,240,0.55)' : 'rgba(30,58,42,0.25)'}`,
          background: dark ? 'rgba(251,247,240,0.08)' : 'rgba(255,255,255,0.6)',
          color: fg,
          fontSize: 25,
          fontWeight: 500,
        }}
      >
        <SparkleIcon size={24} color={accentColor} />
        {data.pill}
      </div>
      <div
        style={{
          marginTop: 30,
          fontSize: size,
          fontWeight: 800,
          lineHeight: 1.12,
          color: fg,
          letterSpacing: c.dir === 'ltr' ? -1.5 : 0,
          textShadow: dark ? '0 4px 30px rgba(8,22,14,0.35)' : 'none',
        }}
      >
        {data.headline.map((line) =>
          line.includes(data.accent) ? (
            <div key={line}>
              {line.replace(data.accent, '')}
              <span style={{ color: accentColor }}>{data.accent}</span>
            </div>
          ) : (
            <div key={line}>{line}</div>
          ),
        )}
      </div>
      <div style={{ marginTop: 18, fontSize: 32, fontWeight: 500, color: fg, opacity: dark ? 0.88 : 0.75 }}>
        {data.sub}
      </div>
    </div>
  )
}

const Footer = ({ c, theme }) => {
  const dark = theme === 'dark'
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 40,
        insetInlineStart: PAD,
        padding: '11px 20px 5px',
        borderRadius: 999,
        fontSize: 20,
        color: dark ? colors.cream : colors.mutedInk,
        border: `1.5px solid ${dark ? 'rgba(251,247,240,0.5)' : 'rgba(30,58,42,0.2)'}`,
        background: dark ? 'rgba(20,39,28,0.55)' : 'rgba(255,255,255,0.7)',
      }}
    >
      {c.illustrative}
    </div>
  )
}

const BrandMark = ({ size = 34, label, color = colors.ink }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: size * 0.8, fontWeight: 700, color }}>
    <SparkleIcon size={size} color={colors.copper} filled />
    {label}
  </div>
)

/* ---------- poster 1: build ---------- */

const PhoneMockup = ({ c, d, style }) => (
  <div
    style={{
      position: 'absolute',
      width: 430,
      height: 740,
      borderRadius: 68,
      background: '#0f1511',
      padding: 14,
      boxShadow: '0 50px 100px rgba(8,22,14,0.55), inset 0 0 0 2px #2b332e',
      ...style,
    }}
  >
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 56,
        background: colors.cream,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px 36px 0',
          fontSize: 20,
          fontWeight: 700,
          color: colors.ink,
          direction: 'ltr',
        }}
      >
        <span>9:41</span>
        <div style={{ width: 110, height: 32, borderRadius: 20, background: '#0f1511' }} />
        <span style={{ letterSpacing: 2 }}>▮▮▮</span>
      </div>
      <div style={{ padding: '22px 28px 16px', borderBottom: '1.5px solid rgba(30,58,42,0.1)' }}>
        <BrandMark size={30} label={c.brand} />
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ margin: '0 22px', ...card, boxShadow: '0 6px 20px rgba(30,58,42,0.1)', padding: 20 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: colors.ink }}>{d.appTitle}</div>
        <div style={{ fontSize: 17, color: colors.mutedInk, marginTop: 2 }}>{d.appSub}</div>
        {d.customers.slice(0, 2).map((cu, i) => (
          <div
            key={cu.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginTop: 14,
              fontSize: 19,
              color: colors.ink,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: [colors.copperSoft, '#dfeadf', colors.sand][i],
                color: colors.brandHover,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 17,
              }}
            >
              {i + 1}
            </div>
            <div style={{ flex: 1, fontWeight: 500 }}>{cu.name}</div>
            <div style={{ fontWeight: 700, color: colors.copper }}>
              {cu.points} <span style={{ fontSize: 15, color: colors.mutedInk, fontWeight: 500 }}>{d.pts}</span>
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          margin: '18px 22px 30px',
          padding: '14px 20px',
          borderRadius: 999,
          border: '1.5px solid rgba(30,58,42,0.18)',
          background: colors.white,
          fontSize: 18,
          color: colors.mutedInk,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {d.followUp}
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: colors.brand,
            color: colors.cream,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
          }}
        >
          ↑
        </span>
      </div>
    </div>
  </div>
)

const BuildPoster = ({ c }) => {
  const d = c.build
  return (
    <>
      <DarkBackdrop />
      <Ribbon
        dir={c.dir}
        d={[
          'M -80 1300 C 140 1240, 60 980, 180 900 C 260 850, 300 760, 240 640',
          'M 1160 860 C 900 900, 820 1120, 960 1240 C 1040 1310, 1100 1400, 1100 1460',
        ]}
      />
      <Header c={c} data={d} theme="dark" />
      <PhoneMockup c={c} d={d} style={{ top: 590, insetInlineEnd: 96 }} />
      {/* question bubble */}
      <div
        style={{
          position: 'absolute',
          top: 680,
          insetInlineStart: PAD,
          width: 640,
          ...card,
          background: colors.copperSoft,
          padding: '22px 30px',
        }}
      >
        <div style={{ fontSize: 20, color: colors.mutedInk, marginBottom: 6 }}>{d.you}</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: colors.ink, lineHeight: 1.3 }}>{d.ask}</div>
      </div>
      {/* answer bubble */}
      <div
        style={{
          position: 'absolute',
          top: 838,
          insetInlineStart: 110,
          width: 720,
          ...card,
          padding: '24px 30px',
        }}
      >
        <BrandMark size={30} label={c.brand} />
        <div style={{ fontSize: 33, fontWeight: 700, color: colors.ink, lineHeight: 1.35, marginTop: 10 }}>
          {d.answer}
        </div>
        <div
          style={{
            marginTop: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 20,
            color: colors.brandHover,
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#3fae6a',
              boxShadow: '0 0 0 4px rgba(63,174,106,0.2)',
            }}
          />
          {d.source}
        </div>
      </div>
      <Footer c={c} theme="dark" />
    </>
  )
}

/* ---------- poster 2: report ---------- */

const Donut = ({ values, size = 190, stroke = 34 }) => {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const total = values.reduce((a, b) => a + b, 0)
  const palette = [colors.brand, colors.copper, colors.copperSoft]
  let offset = 0
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      {values.map((v, i) => {
        const len = (v / total) * circ
        const el = (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={palette[i]}
            strokeWidth={stroke}
            strokeDasharray={`${len} ${circ - len}`}
            strokeDashoffset={-offset}
          />
        )
        offset += len
        return el
      })}
    </svg>
  )
}

const DONUT_COLORS = [colors.brand, colors.copper, colors.copperSoft]

const ReportPoster = ({ c }) => {
  const d = c.report
  const max = Math.max(...d.bars.map((b) => b.value))
  const totalUnits = d.bars.reduce((a, b) => a + b.value, 0)
  const totalOrders = d.statuses.reduce((a, b) => a + b.value, 0)
  return (
    <>
      <DarkBackdrop glow="start" />
      <Ribbon
        dir={c.dir}
        d={[
          'M 1160 640 C 960 600, 900 760, 1010 860 C 1100 940, 1040 1080, 880 1120',
          'M -80 1180 C 160 1120, 260 1280, 220 1460',
        ]}
      />
      <Header c={c} data={d} theme="dark" />
      {/* question */}
      <div
        style={{
          position: 'absolute',
          top: 618,
          insetInline: PAD,
          ...card,
          background: 'rgba(251,247,240,0.96)',
          padding: '20px 30px',
          zIndex: 2,
        }}
      >
        <div style={{ fontSize: 19, letterSpacing: c.dir === 'ltr' ? 2 : 0, color: colors.mutedInk, textTransform: 'uppercase' }}>
          {d.youAsked}
        </div>
        <div style={{ fontSize: 32, fontWeight: 700, color: colors.ink, marginTop: 4 }}>{d.ask}</div>
      </div>
      {/* dashboard */}
      <div
        style={{
          position: 'absolute',
          top: 770,
          insetInline: 44,
          height: 470,
          ...card,
          background: '#f7f3ec',
          display: 'flex',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: 84,
            background: colors.brand,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 26,
            gap: 26,
          }}
        >
          <SparkleIcon size={34} color={colors.amber} filled />
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: i === 1 ? 'rgba(243,181,95,0.25)' : 'rgba(251,247,240,0.1)',
                border: i === 1 ? `2px solid ${colors.amber}` : 'none',
              }}
            />
          ))}
        </div>
        <div style={{ flex: 1, padding: '24px 26px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: colors.ink, marginBottom: 18 }}>{d.title}</div>
          <div style={{ display: 'flex', gap: 18, flex: 1 }}>
            {/* bars */}
            <div style={{ flex: 1.15, background: colors.white, borderRadius: 22, padding: 22 }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: colors.ink }}>{d.barsTitle}</div>
              <div style={{ fontSize: 16, color: colors.mutedInk, marginTop: 6 }}>{d.total}</div>
              <div style={{ fontSize: 38, fontWeight: 700, color: colors.ink, lineHeight: 1.1 }}>
                {totalUnits.toLocaleString('en-US')}{' '}
                <span style={{ fontSize: 18, fontWeight: 500, color: colors.mutedInk }}>{d.units}</span>
              </div>
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 13 }}>
                {d.bars.map((b) => (
                  <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 17 }}>
                    <div style={{ width: 128, color: colors.ink, whiteSpace: 'nowrap' }}>{b.label}</div>
                    <div style={{ flex: 1, height: 14, borderRadius: 8, background: colors.sand }}>
                      <div
                        style={{
                          width: `${(b.value / max) * 100}%`,
                          height: '100%',
                          borderRadius: 8,
                          background: `linear-gradient(${c.dir === 'rtl' ? 270 : 90}deg, ${colors.brandHover}, ${colors.copper})`,
                        }}
                      />
                    </div>
                    <div style={{ width: 38, fontWeight: 700, color: colors.ink, textAlign: 'end' }}>{b.value}</div>
                  </div>
                ))}
              </div>
            </div>
            {/* donut */}
            <div style={{ flex: 1, background: colors.white, borderRadius: 22, padding: 22 }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: colors.ink }}>{d.donutTitle}</div>
              <div style={{ fontSize: 16, color: colors.mutedInk, marginTop: 6 }}>{d.total}</div>
              <div style={{ fontSize: 38, fontWeight: 700, color: colors.ink, lineHeight: 1.1 }}>
                {totalOrders.toLocaleString('en-US')}{' '}
                <span style={{ fontSize: 18, fontWeight: 500, color: colors.mutedInk }}>{d.orders}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 20 }}>
                <Donut values={d.statuses.map((s) => s.value)} size={150} stroke={28} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                  {d.statuses.map((s, i) => (
                    <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17 }}>
                      <span
                        style={{ width: 12, height: 12, borderRadius: '50%', background: DONUT_COLORS[i], flexShrink: 0 }}
                      />
                      <span style={{ flex: 1, color: colors.ink, whiteSpace: 'nowrap' }}>{s.label}</span>
                      <span style={{ fontWeight: 700, color: colors.ink }}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer c={c} theme="dark" />
    </>
  )
}

/* ---------- poster 3: seo ---------- */

const ScoreRing = ({ value, size = 150, stroke = 16, color = colors.brandHover, label }) => {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.sand} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(value / 100) * circ} ${circ}`}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ fontSize: size * 0.3, fontWeight: 700, color: colors.ink, lineHeight: 1 }}>{value}</div>
        {label && <div style={{ fontSize: 15, color: colors.mutedInk, marginTop: 4 }}>{label}</div>}
      </div>
    </div>
  )
}

const SeoPoster = ({ c }) => {
  const d = c.seo
  return (
    <>
      <DarkBackdrop />
      <Ribbon
        dir={c.dir}
        d={[
          'M -80 700 C 140 640, 240 820, 130 960 C 40 1080, 140 1200, 320 1180',
          'M 1160 1120 C 1000 1160, 960 1300, 1040 1460',
        ]}
      />
      <Header c={c} data={d} theme="dark" />
      <div
        style={{
          position: 'absolute',
          top: 610,
          insetInline: PAD,
          ...card,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 28px',
            background: colors.brand,
            color: colors.cream,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, fontWeight: 700 }}>
            <SparkleIcon size={26} color={colors.amber} filled />
            {d.app}
          </div>
          <div style={{ display: 'flex', gap: 8, direction: 'ltr' }}>
            {[0, 1, 2].map((i) => (
              <span key={i} style={{ width: 12, height: 12, borderRadius: '50%', background: 'rgba(251,247,240,0.3)' }} />
            ))}
          </div>
        </div>
        <div style={{ padding: 28, background: '#f7f3ec' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ opacity: 0.45 }}>
                <ScoreRing value={d.before} size={96} stroke={11} color={colors.copper} />
              </div>
              <div style={{ fontSize: 34, color: colors.copper, fontWeight: 700 }}>{c.dir === 'rtl' ? '←' : '→'}</div>
              <ScoreRing value={d.after} size={132} stroke={14} label={d.scoreLabel} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 30, fontWeight: 700, color: colors.ink }}>{d.product}</div>
              <div
                style={{
                  marginTop: 10,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 16px',
                  borderRadius: 999,
                  background: colors.copperSoft,
                  color: '#9a5a22',
                  fontSize: 19,
                  fontWeight: 700,
                }}
              >
                <SparkleIcon size={18} color={colors.copper} filled />
                {d.suggest}
              </div>
            </div>
          </div>
          {d.fields.map((f) => (
            <div key={f.label} style={{ marginTop: 18 }}>
              <div style={{ fontSize: 18, color: colors.mutedInk, marginBottom: 6 }}>{f.label}</div>
              <div
                style={{
                  background: colors.white,
                  border: `2px solid ${colors.copper}`,
                  borderRadius: 16,
                  padding: '14px 18px',
                  fontSize: 22,
                  color: colors.ink,
                  lineHeight: 1.4,
                  boxShadow: '0 0 0 5px rgba(217,139,63,0.12)',
                }}
              >
                {f.value}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 18 }}>
            <div
              style={{
                padding: '12px 34px',
                borderRadius: 14,
                background: colors.brand,
                color: colors.cream,
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {d.save}
            </div>
          </div>
        </div>
      </div>
      {/* google result */}
      <div
        style={{
          position: 'absolute',
          top: 1112,
          insetInlineEnd: 40,
          width: 700,
          ...card,
          padding: '22px 26px',
          zIndex: 3,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, direction: 'ltr' }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: colors.sand,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 17,
                fontWeight: 700,
                color: '#4285F4',
              }}
            >
              G
            </div>
            <div style={{ fontSize: 17, color: '#4d5156' }}>{d.googleUrl}</div>
          </div>
          <div
            style={{
              padding: '4px 14px',
              borderRadius: 999,
              background: '#e3f1e7',
              color: colors.brandHover,
              fontSize: 17,
              fontWeight: 700,
            }}
          >
            ▲ {d.rank}
          </div>
        </div>
        <div style={{ fontSize: 25, color: '#1a0dab', fontWeight: 500, lineHeight: 1.3 }}>{d.googleTitle}</div>
        <div style={{ fontSize: 18, color: '#4d5156', marginTop: 4, lineHeight: 1.4 }}>{d.googleDesc}</div>
      </div>
      <Footer c={c} theme="dark" />
    </>
  )
}

/* ---------- poster 4: insight (light) ---------- */

const TREND = [38, 42, 40, 51, 48, 56, 54, 63, 60, 71, 68, 79, 84]

const TrendChart = ({ width, height, dir }) => {
  const max = 90
  const step = width / (TREND.length - 1)
  const pts = TREND.map((v, i) => [i * step, height - (v / max) * height])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = `${line} L ${width} ${height} L 0 ${height} Z`
  const [lx, ly] = pts[pts.length - 1]
  return (
    <svg width={width} height={height} style={{ overflow: 'visible', transform: dir === 'rtl' ? 'scaleX(-1)' : undefined }}>
      <defs>
        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colors.copper} stopOpacity="0.35" />
          <stop offset="100%" stopColor={colors.copper} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#trendFill)" />
      <path d={line} fill="none" stroke={colors.copper} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r={8} fill={colors.white} stroke={colors.copper} strokeWidth={4} />
    </svg>
  )
}

const InsightPoster = ({ c }) => {
  const d = c.insight
  return (
    <>
      <LightBackdrop />
      <Ribbon
        dir={c.dir}
        d={[
          'M 1160 700 C 940 680, 900 860, 1000 980 C 1080 1080, 1020 1220, 860 1260',
          'M -80 940 C 120 900, 180 1060, 100 1180 C 50 1260, 80 1360, 140 1440',
        ]}
      />
      <Header c={c} data={d} theme="light" />
      <div
        style={{
          position: 'absolute',
          top: 610,
          insetInline: PAD,
          ...card,
          boxShadow: '0 30px 80px rgba(30,58,42,0.22), 0 4px 14px rgba(30,58,42,0.08)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 28px',
            background: colors.brand,
            color: colors.cream,
          }}
        >
          <div style={{ fontSize: 26, fontWeight: 700 }}>{d.appName}</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 20,
              fontWeight: 700,
              background: 'rgba(251,247,240,0.14)',
              padding: '6px 16px',
              borderRadius: 999,
            }}
          >
            <span style={{ width: 11, height: 11, borderRadius: '50%', background: colors.amber }} />
            {d.live}
          </div>
        </div>
        <div style={{ padding: 26, background: colors.sand }}>
          <div style={{ display: 'flex', gap: 14 }}>
            {d.stats.map((s) => (
              <div key={s.label} style={{ flex: 1, background: colors.cream, borderRadius: 18, padding: '16px 18px' }}>
                <div style={{ fontSize: 19, color: colors.mutedInk }}>{s.label}</div>
                <div style={{ fontSize: 31, fontWeight: 700, color: colors.ink, marginTop: 2, whiteSpace: 'nowrap' }}>
                  {s.prefix && <span style={{ fontSize: 18, fontWeight: 500 }}>{s.prefix}</span>}
                  {s.value}
                  {s.suffix && <span style={{ fontSize: 18, fontWeight: 500 }}>{s.suffix}</span>}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: colors.brandHover }}>
                  <span style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>{s.delta}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, background: colors.cream, borderRadius: 18, padding: '16px 20px 20px' }}>
            <div style={{ fontSize: 19, color: colors.mutedInk, marginBottom: 12 }}>{d.trend}</div>
            <div style={{ direction: 'ltr' }}>
              <TrendChart width={872} height={110} />
            </div>
          </div>
          <div style={{ height: 170 }} />
        </div>
      </div>
      {d.insights.map((ins, i) => (
        <div
          key={ins.text}
          style={{
            position: 'absolute',
            top: 1010 + i * 128,
            insetInlineStart: i === 0 ? 40 : 110,
            width: 860,
            ...card,
            boxShadow: '0 24px 60px rgba(30,58,42,0.22), 0 2px 8px rgba(30,58,42,0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '20px 24px',
            borderInlineStart: `7px solid ${i === 0 ? colors.copper : colors.brandHover}`,
          }}
        >
          <div style={{ fontSize: 38 }}>{ins.icon}</div>
          <div style={{ flex: 1, fontSize: 25, fontWeight: 500, color: colors.ink, lineHeight: 1.35 }}>{ins.text}</div>
          <div
            style={{
              fontSize: 21,
              fontWeight: 700,
              color: colors.cream,
              background: i === 0 ? colors.copper : colors.brand,
              padding: '10px 20px',
              borderRadius: 12,
              whiteSpace: 'nowrap',
            }}
          >
            {ins.action}
          </div>
        </div>
      ))}
      <Footer c={c} theme="light" />
    </>
  )
}

/* ---------- entry ---------- */

const POSTERS = { build: BuildPoster, report: ReportPoster, seo: SeoPoster, insight: InsightPoster }

export const Poster = ({ lang, poster }) => {
  const c = posterCopy[lang]
  const Body = POSTERS[poster]
  return (
    <AbsoluteFill style={{ ...font, direction: c.dir, overflow: 'hidden', background: colors.brand }}>
      <PosterFonts />
      <Body c={c} />
    </AbsoluteFill>
  )
}
