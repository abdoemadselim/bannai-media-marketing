import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors, font } from '../theme'

export const useEnter = (delay, damping = 16) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - delay, fps, config: { damping } })
}

export const Rise = ({ delay, distance = 36, style, children }) => {
  const p = useEnter(delay)
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * distance}px)`, ...style }}>{children}</div>
}

export const Backdrop = () => {
  const frame = useCurrentFrame()
  const drift = frame * 0.25
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(900px 700px at ${18 + drift / 20}% 12%, ${colors.sand} 0%, transparent 70%), radial-gradient(900px 700px at ${88 - drift / 20}% 96%, ${colors.copperSoft} 0%, transparent 70%), ${colors.cream}`,
      }}
    />
  )
}

export const Brand = ({ props, size }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.5, fontSize: size, fontWeight: 700 }}>
    {props.logo && <Img src={staticFile(props.logo)} style={{ width: size * 1.7, height: size * 1.7, borderRadius: size * 0.4 }} />}
    {props.appName}
  </div>
)

export const Title = ({ lines, accent, accentColor, size, delay = 4 }) => {
  const wipe = useEnter(delay + 18, 20)
  return (
    <div style={{ fontSize: size, lineHeight: 1.3, fontWeight: 900, color: colors.brandDark }}>
      {lines.map((line, i) => {
        const [before, after] = accent && line.includes(accent) ? line.split(accent) : [line, null]
        return (
          <Rise key={line} delay={delay + i * 5}>
            {before}
            {after !== null && (
              <span
                style={{
                  background: `linear-gradient(transparent 56%, ${accentColor}aa 56%, ${accentColor}aa 94%, transparent 94%) no-repeat`,
                  backgroundSize: `${wipe * 100}% 100%`,
                  backgroundPosition: 'inline-start',
                  padding: '0 10px',
                }}
              >
                {accent}
              </span>
            )}
            {after}
          </Rise>
        )
      })}
    </div>
  )
}

// The closing screen of every app video: the app's logo and name, a two-line
// headline with one phrase marked, and the button. Change it here only.
const BUTTONS = { ar: 'فعّله من متجر بناي', en: 'Enable it on BannAi' }

export const EndCard = ({ appName, logo, lang, accentColor, headline, accent, button }) => {
  const { width, height } = useVideoConfig()
  const reel = height > width
  const pop = useEnter(26, 12)
  return (
    <AbsoluteFill style={{ ...font, color: colors.ink, alignItems: 'center', justifyContent: 'center', gap: 54, textAlign: 'center', padding: 80 }}>
      <Backdrop />
      <Rise delay={2} style={{ position: 'relative' }}>
        <Brand props={{ appName, logo }} size={52} />
      </Rise>
      <div style={{ position: 'relative' }}>
        <Title lines={headline} accent={accent} accentColor={accentColor || colors.amber} size={reel ? 88 : 92} delay={8} />
      </div>
      <div style={{ position: 'relative', transform: `scale(${pop})`, background: colors.brandDark, color: colors.cream, fontSize: 46, fontWeight: 700, padding: '26px 70px', borderRadius: 22 }}>
        {button || BUTTONS[lang] || BUTTONS.ar}
      </div>
    </AbsoluteFill>
  )
}
