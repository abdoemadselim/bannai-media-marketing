import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Ambient } from '../../components/Ambient'
import { Headline } from '../../components/Headline'
import { useCopy } from '../../LanguageContext'
import { SfxAt } from '../../scenes/SfxAt'
import { colors, font } from '../../theme'
import { SEO_SFX } from '../copy.mjs'

const resultFrame = (i) => 16 + i * 6
const CARD_FRAME = 42
const issueFrame = (i) => 58 + i * 10

const Bar = ({ width, color = colors.sand, height = 14 }) => (
  <div style={{ width, height, borderRadius: 999, background: color }} />
)

const Result = ({ name, index }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const appear = spring({ frame: frame - resultFrame(index), fps, config: { damping: 14 } })
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: '16px 0',
        borderTop: index ? `2px solid ${colors.sand}` : 'none',
        opacity: appear,
        transform: `translateY(${interpolate(appear, [0, 1], [20, 0])}px)`,
      }}
    >
      <div style={{ fontSize: 30, fontWeight: 700, color: '#1a4fb4' }}>{name}</div>
      <Bar width={`${80 - index * 8}%`} />
    </div>
  )
}

const Issue = ({ label, index }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const hit = spring({ frame: frame - issueFrame(index), fps, config: { damping: 10, stiffness: 200 } })
  const shake = frame >= issueFrame(index) ? Math.sin((frame - issueFrame(index)) * 1.8) * 8 * (1 - hit) : 0
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '14px 20px',
        borderRadius: 16,
        background: frame >= issueFrame(index) ? colors.copperSoft : colors.sand,
        transform: `translateX(${shake}px)`,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: colors.copper,
          color: colors.cream,
          fontSize: 24,
          fontWeight: 900,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${hit})`,
        }}
      >
        !
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, color: colors.ink, opacity: interpolate(hit, [0, 1], [0.4, 1]) }}>
        {label}
      </div>
    </div>
  )
}

export const HookScene = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { text, dir } = useCopy()
  const { headline, accent, query, results, product, page, issues } = text.hook

  const serpIn = spring({ frame: frame - 6, fps, config: { damping: 16 } })
  const cardIn = spring({ frame: frame - CARD_FRAME, fps, config: { damping: 14 } })

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${colors.heroTop} 0%, ${colors.heroMid} 45%, ${colors.brand} 100%)`, alignItems: 'center', direction: dir }}>
      <Ambient />
      {results.map((_, i) => (
        <SfxAt key={`pop-${i}`} sfx={SEO_SFX.pop} from={resultFrame(i)} frames={15} volume={0.22} />
      ))}
      <SfxAt sfx={SEO_SFX.pop} from={CARD_FRAME} frames={15} volume={0.3} />
      {issues.map((_, i) => (
        <SfxAt key={`thud-${i}`} sfx={SEO_SFX.thud} from={issueFrame(i)} frames={15} volume={0.4} />
      ))}
      <Headline lines={headline} accent={accent} accentColor={colors.amber} color={colors.cream} style={{ marginTop: 110 }} />
      <div
        style={{
          ...font,
          position: 'absolute',
          top: 420,
          width: 900,
          padding: '26px 34px 14px',
          borderRadius: 28,
          background: colors.cream,
          boxShadow: '0 24px 60px rgba(20,39,28,0.3)',
          opacity: serpIn,
          transform: `translateY(${interpolate(serpIn, [0, 1], [50, 0])}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '16px 24px',
            borderRadius: 999,
            border: '2px solid rgba(30,58,42,0.15)',
            background: colors.white,
            fontSize: 30,
            color: colors.ink,
            marginBottom: 6,
          }}
        >
          <span>🔍</span>
          {query}
        </div>
        {results.map((name, i) => (
          <Result key={name} name={name} index={i} />
        ))}
      </div>
      <div
        style={{
          ...font,
          position: 'absolute',
          top: 860,
          width: 900,
          padding: '26px 30px',
          borderRadius: 28,
          background: colors.cream,
          boxShadow: '0 24px 60px rgba(20,39,28,0.35)',
          opacity: cardIn,
          transform: `translateY(${interpolate(cardIn, [0, 1], [60, 0])}px) scale(${interpolate(cardIn, [0, 1], [0.94, 1])})`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: colors.sand,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 36,
            }}
          >
            🧴
          </div>
          <div style={{ fontSize: 34, fontWeight: 700, color: colors.ink }}>{product}</div>
          <div
            style={{
              marginInlineStart: 'auto',
              background: colors.copper,
              color: colors.cream,
              fontSize: 24,
              fontWeight: 700,
              padding: '8px 18px',
              borderRadius: 999,
            }}
          >
            {page}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {issues.map((issue, i) => (
            <Issue key={issue} label={issue} index={i} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  )
}
