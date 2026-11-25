import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Headline } from '../components/Headline'
import { SFX } from '../copy.mjs'
import { useCopy } from '../LanguageContext'
import { colors, font } from '../theme'
import { SfxAt } from './SfxAt'

const TYPE_START = 26
const FRAMES_PER_CHAR = 1.4

export const DescribeScene = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { text, dir } = useCopy()
  const { headline, accent, prompt, button, chips } = text.describe

  const cardIn = spring({ frame: frame - 10, fps, config: { damping: 16 } })
  const typed = prompt.slice(0, Math.max(0, Math.floor((frame - TYPE_START) / FRAMES_PER_CHAR)))
  const doneTyping = typed.length === prompt.length
  const typingEnd = TYPE_START + prompt.length * FRAMES_PER_CHAR
  const pressFrame = Math.round(typingEnd + 10)
  const press = spring({ frame: frame - pressFrame, fps, config: { damping: 10, stiffness: 300 } })
  const caretOn = !doneTyping || Math.floor(frame / 15) % 2 === 0

  return (
    <AbsoluteFill style={{ background: colors.cream, alignItems: 'center', direction: dir }}>
      <SfxAt sfx={SFX.typing} from={TYPE_START} frames={typingEnd - TYPE_START} volume={0.35} />
      <SfxAt sfx={SFX.click} from={pressFrame} frames={15} volume={0.6} />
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
          top: 470,
          width: 920,
          padding: '38px 42px 32px',
          borderRadius: 30,
          background: colors.white,
          border: `2px solid rgba(30,58,42,0.14)`,
          boxShadow: '0 30px 70px rgba(30,58,42,0.14)',
          opacity: cardIn,
          transform: `translateY(${interpolate(cardIn, [0, 1], [60, 0])}px)`,
        }}
      >
        <div style={{ color: colors.ink, fontSize: 44, lineHeight: 1.45, minHeight: 130 }}>
          {typed}
          <span style={{ color: colors.copper, opacity: caretOn ? 1 : 0 }}>|</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
          <div
            style={{
              background: colors.brand,
              color: colors.cream,
              fontSize: 34,
              fontWeight: 700,
              padding: '20px 38px',
              borderRadius: 18,
              boxShadow: '0 8px 20px rgba(30,58,42,0.25)',
              transform: `scale(${doneTyping ? interpolate(press, [0, 0.5, 1], [1, 0.92, 1]) : 1})`,
            }}
          >
            {button}
          </div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 860,
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
          justifyContent: 'center',
          width: 960,
        }}
      >
        {chips.map((chip, i) => {
          const chipIn = spring({ frame: frame - 30 - i * 5, fps, config: { damping: 16 } })
          return (
            <div
              key={chip}
              style={{
                ...font,
                fontSize: 30,
                color: colors.ink,
                background: colors.sand,
                padding: '14px 26px',
                borderRadius: 999,
                opacity: chipIn,
                transform: `translateY(${interpolate(chipIn, [0, 1], [20, 0])}px)`,
              }}
            >
              {chip}
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}
