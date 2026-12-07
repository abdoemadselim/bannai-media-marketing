import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import { AbsoluteFill, cancelRender, continueRender, delayRender, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors, font, looks } from '../theme'

// The direction's look (theme.js `looks`) for every scene under it; cream unless a video sets one.
export const LookContext = createContext(looks.cream)
export const useLook = () => useContext(LookContext)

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
  const look = useLook()
  const drift = frame * 0.25
  if (look !== looks.cream) return <AbsoluteFill style={{ background: look.background }} />
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(900px 700px at ${18 + drift / 20}% 12%, ${colors.sand} 0%, transparent 70%), radial-gradient(900px 700px at ${88 - drift / 20}% 96%, ${colors.copperSoft} 0%, transparent 70%), ${colors.cream}`,
      }}
    />
  )
}

// `logoLight` (optional) is drawn instead of `logo` on the dark looks, where a dark logo would vanish.
export const Brand = ({ props, size }) => {
  const look = useLook()
  const logo = look !== looks.cream && props.logoLight ? props.logoLight : props.logo
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.5, fontSize: size, fontWeight: 700 }}>
      {logo && <Img src={staticFile(logo)} style={{ width: size * 1.7, height: size * 1.7, borderRadius: size * 0.4 }} />}
      {props.appName}
    </div>
  )
}

// A headline: Bold lines, the accent phrase in copper (bannai.tech's static accent word). Each line
// stays on one line; a line wider than `maxWidth` shrinks the whole title to fit, measured once
// the fonts are in, before the frame is drawn.
export const Title = ({ lines, accent, size, maxWidth, delay = 4 }) => {
  const box = useRef(null)
  const look = useLook()
  const [fit, setFit] = useState(size)
  const [handle] = useState(() => delayRender('fit title'))
  useLayoutEffect(() => {
    document.fonts.ready.then(() => {
      const widest = Math.max(...[...box.current.querySelectorAll('[data-line]')].map((el) => el.getBoundingClientRect().width))
      setFit(maxWidth && widest > maxWidth ? Math.floor((size * maxWidth) / widest) : size)
      continueRender(handle)
    }, cancelRender)
  }, [handle, size, maxWidth])
  return (
    <div ref={box} style={{ fontSize: fit, lineHeight: 1.3, fontWeight: 'var(--title-weight, 700)', color: look.title }}>
      {lines.map((line, i) => {
        const [before, after] = accent && line.includes(accent) ? line.split(accent) : [line, null]
        return (
          <Rise key={line} delay={delay + i * 5} style={{ whiteSpace: 'nowrap' }}>
            <span data-line>
              {before}
              {after !== null && <span style={{ color: look.accent }}>{accent}</span>}
              {after}
            </span>
          </Rise>
        )
      })}
    </div>
  )
}

// The closing screen of every app video: the app's logo and name and a two-line headline with one
// phrase marked. No call-to-action button. Change it here only.
export const EndCard = ({ appName, logo, logoLight, lang, accentColor, headline, accent }) => {
  const { width, height } = useVideoConfig()
  const reel = height > width
  const look = useLook()
  return (
    <AbsoluteFill style={{ ...font, color: look.text, alignItems: 'center', justifyContent: 'center', gap: 54, textAlign: 'center', padding: 80 }}>
      <Backdrop />
      <Rise delay={2} style={{ position: 'relative' }}>
        <Brand props={{ appName, logo, logoLight }} size={52} />
      </Rise>
      <div style={{ position: 'relative' }}>
        <Title lines={headline} accent={accent} size={reel ? 88 : 92} maxWidth={width - 200} delay={8} />
      </div>
    </AbsoluteFill>
  )
}
