import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Headline } from '../components/Headline'
import { SFX } from '../copy.mjs'
import { useCopy } from '../LanguageContext'
import { colors, font } from '../theme'
import { SfxAt } from './SfxAt'

const startFrame = (i) => 22 + i * 20
const doneFrame = (i) => startFrame(i) + 20

const Status = ({ index }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const done = frame >= doneFrame(index)
  const started = frame >= startFrame(index)
  const pop = spring({ frame: frame - doneFrame(index), fps, config: { damping: 10, stiffness: 220 } })

  if (done) {
    return (
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: colors.brandHover,
          color: colors.cream,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 30,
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
        width: 52,
        height: 52,
        borderRadius: '50%',
        border: `5px solid ${started ? colors.copperSoft : colors.sand}`,
        borderTopColor: started ? colors.copper : colors.sand,
        transform: `rotate(${frame * 14}deg)`,
      }}
    />
  )
}

export const BuildScene = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { text, dir } = useCopy()
  const { headline, accent, tasks, noCode } = text.build

  const cardIn = spring({ frame: frame - 8, fps, config: { damping: 16 } })
  const progress = interpolate(frame, [startFrame(0), doneFrame(tasks.length - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const badge = spring({ frame: frame - doneFrame(tasks.length - 1) - 6, fps, config: { damping: 12 } })

  return (
    <AbsoluteFill style={{ background: colors.sand, alignItems: 'center', direction: dir }}>
      {tasks.map((task, i) => (
        <SfxAt key={task} sfx={SFX.tick} from={doneFrame(i)} frames={15} volume={0.4} />
      ))}
      <Headline
        lines={headline}
        accent={accent}
        accentColor={colors.copper}
        color={colors.ink}
        style={{ marginTop: 130 }}
      />
      <div
        style={{
          ...font,
          position: 'absolute',
          top: 480,
          width: 900,
          padding: '40px 44px',
          borderRadius: 30,
          background: colors.cream,
          boxShadow: '0 30px 70px rgba(30,58,42,0.14)',
          opacity: cardIn,
          transform: `translateY(${interpolate(cardIn, [0, 1], [60, 0])}px)`,
        }}
      >
        {tasks.map((task, i) => (
          <div
            key={task}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 26,
              padding: '18px 0',
              fontSize: 38,
              color: frame >= startFrame(i) ? colors.ink : colors.mutedInk,
              opacity: frame >= startFrame(i) ? 1 : 0.5,
            }}
          >
            <Status index={i} />
            {task}
          </div>
        ))}
        <div style={{ marginTop: 24, height: 14, borderRadius: 999, background: colors.sand, overflow: 'hidden' }}>
          <div style={{ width: `${progress * 100}%`, height: '100%', background: colors.brand, borderRadius: 999 }} />
        </div>
      </div>
      <div
        style={{
          ...font,
          position: 'absolute',
          top: 1080,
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
