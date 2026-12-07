import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion'
import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { getAudioDurationInSeconds } from '@remotion/media-utils'
import { MUSIC_FILE } from '../copy.mjs'
import { colors, font, Fonts, FPS } from '../theme'
import { EndCard, Rise, Title } from '../components/EndCard'
import { StepsScene } from '../listing/StepsScene'

// A comparison story, 16:9: two made-up store owners side by side the whole time, Mahmoud (without
// BannAi) on the right and Faris (with BannAi) on the left. A scene is about one of them (`side`:
// "mahmoud" | "faris": their half lights up with a caption and a drawn card, the other half dims) or
// both ("both": a title across the top, a card in the middle), or "steps" (how to start, before the end card). One narrator, one voice file a scene,
// then the standard end card. Text comes from `scenes` and `end` in the listing file; the people are
// the PNGs in public/story/characters/<who>-<pose>.png (scripts/cut-characters.mjs).

const TRANSITION = 12
const VOICE_DELAY = 12
const SCENE_MIN = 4 * FPS
const END_MIN = 6 * FPS
const W = 1920
const HALF = W / 2
const CHAR_H = 640
const INNER = { width: 540, offset: 380 } // the card's column inside a half, between the person and the divider

const total = (frames) => frames.reduce((a, b) => a + b, 0) - TRANSITION * (frames.length - 1)

export const calculateVersusMetadata = async ({ props }) => {
  // No voice yet (render-versus --no-voice): every scene and the end card get 5 seconds.
  const count = (props.scenes?.length || 0) + 1
  const seconds = props.voice?.length ? await Promise.all(props.voice.map((f) => getAudioDurationInSeconds(staticFile(f)))) : Array(count).fill(5 - (VOICE_DELAY + TRANSITION * 2 + 18) / FPS)
  // The voice starts as the fade-in ends and the next fade starts about 0.4 s after it ends (the voice
  // files are trimmed of their own silence), so the narrator flows from scene to scene.
  const pad = VOICE_DELAY + TRANSITION
  const frames = seconds.map((s, i) => Math.max(i === seconds.length - 1 ? END_MIN : SCENE_MIN, Math.ceil(s * FPS) + pad))
  return { durationInFrames: total(frames), props: { ...props, frames } }
}

const HALVES = {
  faris: { left: 0, bg: 'radial-gradient(700px 600px at 30% 70%, #dcebdf 0%, transparent 70%), #f1f6f1', pill: colors.heroMid },
  mahmoud: { left: HALF, bg: 'radial-gradient(700px 600px at 70% 70%, #d9dde3 0%, transparent 70%), #eceef1', pill: '#5f6b78' },
}
// Where a half's inner column (card, caption) sits: toward the divider, clear of the person.
const innerStyle = (who) => (who === 'faris' ? { left: INNER.offset } : { right: INNER.offset })

const Person = ({ who, pose, dim }) => (
  <div style={{ position: 'absolute', bottom: 34, [who === 'faris' ? 'left' : 'right']: 30, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div style={{ position: 'absolute', bottom: -10, width: 260, height: 26, borderRadius: '50%', background: 'rgba(30,40,35,.14)' }} />
    <Img
      src={staticFile(`story/characters/${who}-${pose}.png`)}
      style={{ height: CHAR_H, position: 'relative', filter: dim ? 'grayscale(0.7)' : 'none', opacity: dim ? 0.55 : 1 }}
    />
  </div>
)

const NamePill = ({ who, names }) => (
  <div
    style={{
      position: 'absolute', top: 40, [who === 'faris' ? 'left' : 'right']: 48, direction: 'rtl',
      display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 999, padding: '12px 14px 12px 26px',
      boxShadow: '0 8px 24px rgba(30,40,35,.10)', fontSize: 34, fontWeight: 800, color: colors.ink,
    }}
  >
    <span style={{ background: HALVES[who].pill, color: '#fff', borderRadius: 999, padding: '6px 18px', fontSize: 26, fontWeight: 700 }}>{names[`${who}Tag`]}</span>
    {names[who]}
  </div>
)

const Card = ({ children, style, delay = 10 }) => (
  <Rise delay={delay} distance={40} style={{ background: '#fff', borderRadius: 30, padding: 34, boxShadow: '0 24px 60px rgba(30,40,35,.14)', direction: 'rtl', ...style }}>
    {children}
  </Rise>
)

const Check = ({ size = 34, color = colors.heroMid }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill={color} />
    <path d="M7 12.5l3.2 3L17 9" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const Icon = ({ bg, children, size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: bg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>{children}</div>
)
const Glyph = ({ d, color = '#fff', size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const G = {
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  gift: 'M3 11h18v10H3zM12 11v10M3 7h18v4H3zM12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  headset: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3zM20 19c0 1.5-2 2.5-5 2.5',
  sparkle: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
}
const ICONS = [G.chart, G.gift, G.star]

// The prompt bubble of BannAi's builder (the owner's own words, cream).
const Bubble = ({ text, delay }) => (
  <Rise delay={delay} style={{ background: colors.sand, borderRadius: 20, padding: '18px 24px', fontSize: 28, lineHeight: 1.5, color: colors.ink }}>{text}</Rise>
)

const CARDS = {
  goal: ({ card }) => (
    <Card style={{ width: 760, display: 'flex', flexDirection: 'column', gap: 22 }}>
      {card.items.map((t, i) => (
        <Rise key={t} delay={16 + i * 8} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 36, fontWeight: 700, color: colors.ink }}>
          <Check />
          {t}
        </Rise>
      ))}
    </Card>
  ),
  bills: ({ card }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: INNER.width }}>
      {card.items.map((it, i) => (
        <Card key={it.name} delay={12 + i * 16} style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
          <Icon bg="#8a96a3"><Glyph d={ICONS[i % 3]} /></Icon>
          <div style={{ flex: 1, fontSize: 32, fontWeight: 800, color: colors.ink, whiteSpace: 'nowrap' }}>{it.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fbe3e1', color: '#b3261e', borderRadius: 999, padding: '8px 16px', fontSize: 24, fontWeight: 700, whiteSpace: 'nowrap' }}>
            <Glyph d={G.receipt} color="#b3261e" size={24} />
            {it.tag}
          </div>
        </Card>
      ))}
    </div>
  ),
  solutions: ({ card }) => {
    const frame = useCurrentFrame()
    return (
      <Card style={{ width: INNER.width + 20, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: colors.brandDark }}>{card.title}</div>
        {card.items.map((it, i) => {
          const on = frame >= 34 + i * 18
          return (
            <div key={it.name} style={{ display: 'flex', alignItems: 'center', gap: 16, border: `2px solid ${colors.sand}`, borderRadius: 20, padding: 16 }}>
              <Icon bg={colors.heroMid} size={58}><Glyph d={ICONS[i % 3]} size={28} /></Icon>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: colors.ink }}>{it.name}</div>
                <div style={{ fontSize: 21, color: colors.mutedInk, whiteSpace: 'nowrap' }}>{it.line}</div>
              </div>
              <div
                style={{
                  width: 132, textAlign: 'center', borderRadius: 12, padding: '10px 0', fontSize: 23, fontWeight: 800,
                  background: on ? colors.heroMid : '#fff', color: on ? '#fff' : colors.brandDark, border: `2px solid ${colors.heroMid}`,
                }}
              >
                {on ? card.on : card.off}
              </div>
            </div>
          )
        })}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, fontWeight: 700, color: colors.heroMid }}>
          <Check size={28} />
          {card.note}
        </div>
      </Card>
    )
  },
  // What both need: the label, the ask, and `rows` empty placeholder rows (nobody has it yet).
  need: ({ card }) => (
    <Card style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ fontSize: 24, fontWeight: 700, color: colors.mutedInk }}>{card.label}</div>
      <div style={{ fontSize: 40, fontWeight: 800, color: colors.brandDark }}>{card.text}</div>
      {Array.from({ length: card.rows }, (_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#eceae4' }} />
          <div style={{ flex: 1, height: 22, borderRadius: 11, background: '#eceae4' }} />
          <span style={{ width: 40, textAlign: 'center', fontSize: 28, fontWeight: 800, color: colors.mutedInk }}>?</span>
        </div>
      ))}
    </Card>
  ),
  waiting: ({ card }) => {
    const frame = useCurrentFrame()
    const day = card.days[Math.min(card.days.length - 1, Math.max(0, Math.floor((frame - 40) / 22)))]
    const dots = Math.floor(frame / 10) % 4
    return (
      <Card style={{ width: INNER.width, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, color: colors.mutedInk, fontWeight: 700 }}>
          <Icon bg="#8a96a3" size={48}><Glyph d={G.mail} size={24} /></Icon>
          {card.to}
        </div>
        <div style={{ background: '#eef0f3', borderRadius: 20, padding: '18px 22px', fontSize: 29, lineHeight: 1.5, color: colors.ink }}>{card.message}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#b3261e' }}>
            {card.status}
            <span style={{ display: 'inline-block', width: 40, textAlign: 'start' }}>{'.'.repeat(dots)}</span>
          </div>
          <div style={{ width: 150, borderRadius: 16, overflow: 'hidden', border: '2px solid #d6dbe1', textAlign: 'center' }}>
            <div style={{ background: '#b3261e', height: 18 }} />
            <div style={{ fontSize: 28, fontWeight: 800, padding: '10px 0', color: colors.ink }}>{day}</div>
          </div>
        </div>
      </Card>
    )
  },
  report: ({ card }) => {
    const frame = useCurrentFrame()
    return (
      <div style={{ width: INNER.width, display: 'flex', flexDirection: 'column', gap: 18, direction: 'rtl' }}>
        <Card style={{ padding: 22 }}>
          <Bubble text={card.prompt} delay={12} />
        </Card>
        <Card delay={34} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: colors.brandDark }}>{card.title}</div>
            <span style={{ background: '#e3efe6', color: colors.heroMid, borderRadius: 999, padding: '6px 16px', fontSize: 22, fontWeight: 800 }}>{card.preview}</span>
          </div>
          {card.rows.map((r, i) => {
            const grow = interpolate(frame, [44 + i * 6, 70 + i * 6], [0, r.value], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
            return (
              <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, color: colors.ink }}>
                <span style={{ width: 80, fontWeight: 700 }}>{r.name}</span>
                <div style={{ flex: 1, height: 22, borderRadius: 11, background: '#eef3ef' }}>
                  <div style={{ width: `${grow * 100}%`, height: '100%', borderRadius: 11, background: colors.heroTop }} />
                </div>
                {r.note && <span style={{ fontSize: 22, color: colors.mutedInk, whiteSpace: 'nowrap' }}>{r.note}</span>}
              </div>
            )
          })}
        </Card>
      </div>
    )
  },
  idea: ({ card }) => (
    <Card style={{ width: 760, display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
        <Icon bg="#c9ced4" size={72}><Glyph d={G.user} size={36} /></Icon>
        <div style={{ fontSize: 30, fontWeight: 700, color: colors.ink, whiteSpace: 'nowrap' }}>{card.who}</div>
      </div>
      <svg width="54" height="30" viewBox="0 0 54 30" aria-hidden="true"><path d="M52 15H6M16 4L4 15l12 11" stroke={colors.copper} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <Rise delay={24} style={{ border: `3px dashed ${colors.copper}`, background: colors.copperSoft, borderRadius: 18, padding: '16px 22px', textAlign: 'center' }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: colors.brandDark }}>{card.coupon}</div>
        <div style={{ fontSize: 30, fontWeight: 800, color: colors.copper, letterSpacing: 2 }}>{card.code}</div>
      </Rise>
    </Card>
  ),
  quote: ({ card }) => (
    <div style={{ width: INNER.width, display: 'flex', flexDirection: 'column', gap: 18, direction: 'rtl' }}>
      <Card style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, border: '2px solid #d6dbe1', borderRadius: 16, padding: '12px 18px', fontSize: 28, color: colors.ink }}>
          <Glyph d={G.search} color="#5f6b78" size={30} />
          {card.search}
        </div>
        <Rise delay={22} style={{ fontSize: 26, color: '#b3261e', fontWeight: 700 }}>{card.empty}</Rise>
      </Card>
      <Card delay={44} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 800, color: colors.ink }}>
          <Icon bg="#8a96a3" size={52}><Glyph d={G.doc} size={26} /></Icon>
          {card.quoteTitle}
        </div>
        {card.lines.map((l, i) => (
          <div key={l.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 20, fontSize: 27, borderTop: '2px solid #eef0f3', paddingTop: 14 }}>
            <span style={{ color: colors.mutedInk }}>{l.label}</span>
            <span style={{ fontWeight: 800, color: i === card.lines.length - 1 ? '#b3261e' : colors.ink }}>{l.value}</span>
          </div>
        ))}
      </Card>
    </div>
  ),
  build: ({ card }) => {
    const frame = useCurrentFrame()
    const picked = frame >= 52
    return (
      <div style={{ width: INNER.width + 20, display: 'flex', flexDirection: 'column', gap: 16, direction: 'rtl' }}>
        <Card style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {card.title && <div style={{ fontSize: 28, fontWeight: 800, color: colors.brandDark }}>{card.title}</div>}
          {card.sub && <div style={{ fontSize: 21, color: colors.mutedInk }}>{card.sub}</div>}
          <Bubble text={card.prompt} delay={12} />
        </Card>
        <Card delay={28} style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 21, color: colors.mutedInk }}>{card.step}</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: colors.ink }}>{card.question}</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {card.options.map((o, i) => {
              const on = picked && i === card.picked
              return (
                <span key={o} style={{ borderRadius: 999, padding: '8px 18px', fontSize: 23, border: `2px solid ${on ? colors.heroMid : '#e2ddd2'}`, background: on ? '#e3efe6' : '#fff', color: on ? colors.heroMid : colors.ink, fontWeight: on ? 800 : 500 }}>
                  {o}
                </span>
              )
            })}
          </div>
        </Card>
        <Card delay={76} style={{ padding: 22, display: 'flex', alignItems: 'center', gap: 16 }}>
          <Icon bg={colors.heroMid} size={58}><Glyph d={G.gift} size={28} /></Icon>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: colors.ink }}>{card.appName}</div>
            <div style={{ fontSize: 21, color: colors.mutedInk }}>{card.appLine}</div>
          </div>
          <span style={{ background: colors.copperSoft, color: '#8a5a22', borderRadius: 999, padding: '6px 14px', fontSize: 21, fontWeight: 800 }}>{card.badge}</span>
        </Card>
      </div>
    )
  },
  manager: ({ card }) => (
    <Card style={{ width: INNER.width, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <span style={{ alignSelf: 'flex-start', background: colors.brandDark, color: colors.cream, borderRadius: 999, padding: '6px 18px', fontSize: 23, fontWeight: 800 }}>{card.plan}</span>
      <Bubble text={card.ask} delay={16} />
      <Rise delay={40} style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <Icon bg={colors.heroMid} size={56}><Glyph d={G.headset} size={28} /></Icon>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: colors.heroMid, marginBottom: 6 }}>{card.from}</div>
          <div style={{ background: '#e3efe6', borderRadius: 20, padding: '16px 22px', fontSize: 28, lineHeight: 1.5, color: colors.ink }}>{card.reply}</div>
        </div>
      </Rise>
    </Card>
  ),
}

// The active half's line, across the top of the half (above the person's head).
const Caption = ({ text, delay = 4 }) => (
  <div style={{ position: 'absolute', top: 150, left: 40, right: 40, display: 'flex', justifyContent: 'center', textAlign: 'center', direction: 'rtl' }}>
    <Title lines={[text]} size={56} maxWidth={HALF - 80} delay={delay} />
  </div>
)

const Scene = ({ scene, names }) => {
  const both = scene.side === 'both'
  const Body = scene.card && CARDS[scene.card.type]
  return (
    <AbsoluteFill>
      {['faris', 'mahmoud'].map((who) => {
        const active = both || scene.side === who
        const own = scene[who] || {}
        return (
          <div key={who} style={{ position: 'absolute', top: 0, bottom: 0, left: HALVES[who].left, width: HALF, background: HALVES[who].bg, overflow: 'hidden' }}>
            <Person who={who} pose={own.pose || 1} dim={!active} />
            {!both && active && <Caption text={scene.caption} />}
            {!both && active && Body && (
              <div style={{ position: 'absolute', top: 260, bottom: 60, ...innerStyle(who), width: INNER.width + 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Body card={scene.card} />
              </div>
            )}
            {both && own.caption && (
              <div style={{ position: 'absolute', top: 430, ...innerStyle(who), width: INNER.width - 40, display: 'flex', justifyContent: 'center' }}>
                <Card delay={20} style={{ fontSize: 38, fontWeight: 800, color: who === 'faris' ? colors.heroMid : '#5f6b78', textAlign: 'center', lineHeight: 1.4 }}>{own.caption}</Card>
              </div>
            )}
            <NamePill who={who} names={names} />
          </div>
        )
      })}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: HALF - 2, width: 4, background: 'linear-gradient(180deg, transparent, rgba(30,40,35,.18) 20%, rgba(30,40,35,.18) 80%, transparent)' }} />
      {both && (
        <div style={{ position: 'absolute', top: 130, left: 0, right: 0, display: 'flex', justifyContent: 'center', textAlign: 'center', direction: 'rtl' }}>
          <Title lines={scene.title} accent={scene.accent} size={66} maxWidth={1060} />
        </div>
      )}
      {both && Body && (
        <div style={{ position: 'absolute', top: 400, bottom: 70, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Body card={scene.card} />
        </div>
      )}
    </AbsoluteFill>
  )
}

export const VersusVideo = (props) => {
  const { frames = [], voice = [], scenes = [] } = props
  if (!frames.length) return null
  const starts = frames.map((_, i) => total(frames.slice(0, i + 1)) - frames[i])
  const all = [
    ...scenes.map((scene, i) =>
      scene.side === 'steps' ? (
        // "How to start": the previous BannAi video's drawn screens (site, signup, email, حلول جاهزة).
        <AbsoluteFill key={i} style={{ direction: 'rtl' }}>
          <StepsScene slide={{ ...scene, appName: props.appName, logo: props.logo, tutorialShared: props.tutorialShared }} frames={frames[i]} />
        </AbsoluteFill>
      ) : (
        <Scene key={i} scene={scene} names={props.names} />
      ),
    ),
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EndCard appName={props.appName} logo={props.logo} lang={props.lang} {...props.end} />
    </AbsoluteFill>,
  ]
  const end = total(frames)
  return (
    <AbsoluteFill style={{ ...font, ...(props.font && { '--font': `'${props.font}'`, '--title-weight': 800 }), color: colors.ink, background: colors.cream }}>
      <Fonts />
      <Audio loop src={staticFile(MUSIC_FILE)} volume={(f) => 0.12 * interpolate(f, [0, 20, end - 45, end], [0, 1, 1, 0], { extrapolateRight: 'clamp' })} />
      {voice.map((file, i) => (
        <Sequence key={file + i} from={starts[i] + VOICE_DELAY}>
          <Audio src={staticFile(file)} />
        </Sequence>
      ))}
      <TransitionSeries>
        {all.flatMap((scene, i) => [
          <TransitionSeries.Sequence key={`s-${i}`} durationInFrames={frames[i]}>
            {scene}
          </TransitionSeries.Sequence>,
          i < all.length - 1 && <TransitionSeries.Transition key={`t-${i}`} presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />,
        ])}
      </TransitionSeries>
    </AbsoluteFill>
  )
}
