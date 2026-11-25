import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Ambient } from '../components/Ambient'
import { Headline } from '../components/Headline'
import { useCopy } from '../LanguageContext'
import { colors, font, heroBackground } from '../theme'

export const EndCardScene = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { text, dir } = useCopy()
  const { headline, accent, button, site } = text.endCard

  const logo = spring({ frame: frame - 4, fps, config: { damping: 14 } })
  const cta = spring({ frame: frame - 26, fps, config: { damping: 12 } })
  const footer = interpolate(frame, [38, 56], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill
      style={{ background: heroBackground, alignItems: 'center', justifyContent: 'center', direction: dir }}
    >
      <Ambient />
      <Img
        src={staticFile('logo-light.svg')}
        style={{
          width: 230,
          marginBottom: 60,
          opacity: logo,
          transform: `scale(${interpolate(logo, [0, 1], [0.8, 1])})`,
        }}
      />
      <Headline lines={headline} accent={accent} accentColor={colors.amber} color={colors.cream} delay={8} />
      <div
        style={{
          ...font,
          marginTop: 70,
          background: colors.cream,
          color: colors.brand,
          fontSize: 42,
          fontWeight: 700,
          padding: '26px 60px',
          borderRadius: 20,
          boxShadow: '0 12px 30px rgba(20,39,28,0.35)',
          transform: `scale(${cta})`,
        }}
      >
        {button}
      </div>
      <div
        style={{ ...font, marginTop: 60, color: colors.cream, fontSize: 32, opacity: footer * 0.85, direction: 'ltr' }}
      >
        {site}
      </div>
    </AbsoluteFill>
  )
}
