import { AbsoluteFill, Img, staticFile, useVideoConfig } from 'remotion'
import { Ambient } from '../components/Ambient'
import { colors, font, Fonts, heroBackground } from '../theme'
import { BrowserFrame, PhoneFrame } from './frames'

// A still poster for one standalone app, from the same props as AppAd.
// `poster` 0 is the hero (hook headline + first screenshot); 1..n are the
// features. Renders at 4:5 (feed) and 9:16 (story).

const Lines = ({ lines, accent, accentColor }) =>
  lines.map((line) => (
    <div key={line}>
      {accent && line.includes(accent) ? (
        <>
          {line.replace(accent, '')}
          <span style={{ color: accentColor }}>{accent}</span>
        </>
      ) : (
        line
      )}
    </div>
  ))

export const AppPoster = (props) => {
  const { width, height } = useVideoConfig()
  const u = width / 1080
  const tall = height / width > 1.5
  const index = Math.min(props.poster ?? 0, props.features.length)
  const feature = index === 0 ? props.features[0] : props.features[index - 1]
  const headline = index === 0 ? props.hook : feature
  const accentColor = props.accentColor || colors.amber
  const chips = props.features.map((f) => f.chip).filter(Boolean).slice(0, 3)

  return (
    <AbsoluteFill
      style={{
        ...font,
        background: heroBackground,
        direction: props.lang === 'ar' ? 'rtl' : 'ltr',
        alignItems: 'center',
        padding: `${(tall ? 120 : 70) * u}px ${70 * u}px`,
        gap: 36 * u,
        color: colors.cream,
      }}
    >
      <Fonts />
      <Ambient />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16 * u,
          padding: `${10 * u}px ${24 * u}px ${10 * u}px ${12 * u}px`,
          borderRadius: 999,
          background: 'rgba(251,247,240,0.12)',
          border: '1.5px solid rgba(251,247,240,0.25)',
          fontSize: 30 * u,
          fontWeight: 700,
        }}
      >
        {props.logo && <Img src={staticFile(props.logo)} style={{ width: 48 * u, height: 48 * u, borderRadius: 12 * u }} />}
        {props.appName}
      </div>
      <div style={{ fontSize: (tall ? 92 : 80) * u, fontWeight: 900, lineHeight: 1.2, textAlign: 'center' }}>
        <Lines lines={headline.headline} accent={headline.accent} accentColor={accentColor} />
      </div>
      {(index === 0 ? props.tagline : feature.caption) && (
        <div style={{ fontSize: 34 * u, opacity: 0.85, textAlign: 'center', maxWidth: 880 * u }}>
          {index === 0 ? props.tagline : feature.caption}
        </div>
      )}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
        {tall && feature.mobileScreenshot ? (
          <PhoneFrame src={feature.mobileScreenshot} height={height * 0.46} />
        ) : (
          // 4:5 has room for a ~0.66-wide window under the copy; story fits wider.
          <BrowserFrame src={feature.screenshot} width={width * (tall ? 0.86 : index === 0 && chips.length ? 0.62 : 0.68)} url={props.domain} />
        )}
      </div>
      {index === 0 && chips.length > 0 && (
        <div style={{ display: 'flex', gap: 14 * u, flexWrap: 'wrap', justifyContent: 'center' }}>
          {chips.map((chip) => (
            <div key={chip} style={{ fontSize: 26 * u, padding: `${10 * u}px ${20 * u}px`, borderRadius: 999, background: 'rgba(251,247,240,0.14)' }}>
              {chip}
            </div>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 * u }}>
        <div
          style={{
            background: colors.cream,
            color: colors.brand,
            fontSize: 36 * u,
            fontWeight: 700,
            padding: `${20 * u}px ${44 * u}px`,
            borderRadius: 18 * u,
          }}
        >
          {props.endCard.button}
        </div>
        <div style={{ fontSize: 28 * u, opacity: 0.85, direction: 'ltr' }}>{props.domain}</div>
      </div>
      {props.illustrative && <div style={{ fontSize: 20 * u, opacity: 0.6 }}>{props.illustrative}</div>}
    </AbsoluteFill>
  )
}
