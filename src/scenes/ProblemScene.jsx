import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Ambient } from '../components/Ambient'
import { Headline } from '../components/Headline'
import { SFX } from '../copy.mjs'
import { useCopy } from '../LanguageContext'
import { colors, font, heroBackground } from '../theme'
import { SfxAt } from './SfxAt'

const ICONS = ['📊', '⭐', '📦', '💬', '🏷️', '🛒']
const appearFrame = (i) => 14 + i * 5
const rejectFrame = (i) => 52 + i * 9

const AppTile = ({ name, index, notAFit }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const appear = spring({ frame: frame - appearFrame(index), fps, config: { damping: 14 } })
  const reject = spring({ frame: frame - rejectFrame(index), fps, config: { damping: 12, stiffness: 160 } })
  const shake = frame >= rejectFrame(index) ? Math.sin((frame - rejectFrame(index)) * 1.6) * 10 * (1 - reject) : 0

  return (
    <div
      style={{
        ...font,
        position: 'relative',
        width: 430,
        height: 132,
        borderRadius: 24,
        background: colors.cream,
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        padding: '0 28px',
        boxShadow: '0 18px 40px rgba(20,39,28,0.25)',
        opacity: appear,
        transform: `translateY(${interpolate(appear, [0, 1], [40, 0])}px) translateX(${shake}px) scale(${interpolate(reject, [0, 1], [1, 0.96])})`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 24,
          background: colors.brandDark,
          opacity: reject * 0.45,
        }}
      />
      <div
        style={{
          width: 76,
          height: 76,
          borderRadius: 18,
          background: colors.sand,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 40,
        }}
      >
        {ICONS[index]}
      </div>
      <div style={{ fontSize: 36, fontWeight: 700, color: colors.ink }}>{name}</div>
      <div
        style={{
          position: 'absolute',
          top: -18,
          insetInlineEnd: 18,
          background: colors.copper,
          color: colors.cream,
          fontSize: 24,
          fontWeight: 700,
          padding: '6px 16px',
          borderRadius: 999,
          opacity: reject,
          transform: `scale(${reject})`,
        }}
      >
        ✕ {notAFit}
      </div>
    </div>
  )
}

export const ProblemScene = () => {
  const { text, dir } = useCopy()
  const { apps, notAFit, headline, accent } = text.problem

  return (
    <AbsoluteFill style={{ background: heroBackground, alignItems: 'center', direction: dir }}>
      <Ambient />
      {apps.map((_, i) => (
        <SfxAt key={`pop-${i}`} sfx={SFX.pop} from={appearFrame(i)} frames={15} volume={0.25} />
      ))}
      {apps.map((_, i) => (
        <SfxAt key={`thud-${i}`} sfx={SFX.thud} from={rejectFrame(i)} frames={15} volume={0.35} />
      ))}
      <Headline
        lines={headline}
        accent={accent}
        accentColor={colors.amber}
        color={colors.cream}
        style={{ marginTop: 120 }}
      />
      <div
        style={{
          position: 'absolute',
          top: 520,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 430px)',
          gap: 36,
        }}
      >
        {apps.map((name, i) => (
          <AppTile key={name} name={name} index={i} notAFit={notAFit} />
        ))}
      </div>
    </AbsoluteFill>
  )
}
