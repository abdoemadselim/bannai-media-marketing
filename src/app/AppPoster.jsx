import { useLayoutEffect, useRef, useState } from 'react'
import { AbsoluteFill, cancelRender, continueRender, delayRender, Img, staticFile, useVideoConfig } from 'remotion'
import { Ambient } from '../components/Ambient'
import { font, Fonts, lookOf } from '../theme'
import { BrowserFrame, PhoneFrame } from './frames'
import { DrawnCollage } from '../listing/ListingVideo'
import { drawnPieces, WIDE } from '../../scripts/lib/pieces.mjs'

// A still poster for one standalone app, from the same props as AppAd.
// `poster` 0 is the hero (hook headline + the first feature's drawn cards); 1..n are the
// features. Each shows its drawn `pieces`, or its screenshot when it has none. Renders at 4:5 (feed) and 9:16 (story).
// `look` (a direction's, directions.json) picks the color treatment: brand (default), cream or night
// (night also sets the copy to the reading side instead of centered).

// Each headline line stays on one line: a line wider than `maxWidth` shrinks the whole headline,
// measured once the fonts are in, before the frame is drawn.
const Headline = ({ size, maxWidth, style, ...rest }) => {
  const box = useRef(null)
  const [fit, setFit] = useState(size)
  const [handle] = useState(() => delayRender('fit poster headline'))
  useLayoutEffect(() => {
    document.fonts.ready.then(() => {
      const widest = Math.max(...[...box.current.querySelectorAll('[data-line]')].map((el) => el.getBoundingClientRect().width))
      setFit(widest > maxWidth ? Math.floor((size * maxWidth) / widest) : size)
      continueRender(handle)
    }, cancelRender)
  }, [handle, size, maxWidth])
  return (
    <div ref={box} style={{ ...style, fontSize: fit }}>
      <Lines {...rest} />
    </div>
  )
}

const Lines = ({ lines, accent, accentColor }) =>
  lines.map((line) => (
    <div key={line} data-line style={{ whiteSpace: 'nowrap', width: 'fit-content', marginInline: 'inherit' }}>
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

// Poster-only tweaks to the drawn cards: a row's sub line keeps its line breaks ("\n" in the file
// starts a new line), and `.stack` (one card plus a full-width notice) stacks them in one column at a
// card's width instead of leaving the card in half of a two-column grid.
const posterCss = `
.poster-pieces .piece .rt span{white-space:pre-line}
.poster-pieces.stack .grid{display:flex!important;flex-direction:column;gap:28px;width:600px!important}
.poster-pieces.stack .grid>div{margin-bottom:0}
`

// A big card figure that can't break (number and currency joined) is zoomed down to fit its card.
const useFitFigures = () => {
  const box = useRef(null)
  const [handle] = useState(() => delayRender('fit poster card figures'))
  useLayoutEffect(() => {
    // Registered after DrawnCollage's own fit (a child's effect runs first), so this sees the final zoom.
    document.fonts.ready.then(() => {
      for (const el of box.current?.querySelectorAll('.piece .big') ?? []) {
        if (el.scrollWidth > el.clientWidth + 1) el.style.zoom = el.clientWidth / el.scrollWidth
      }
      continueRender(handle)
    }, cancelRender)
  }, [handle])
  return box
}

export const AppPoster = (props) => {
  const { width, height } = useVideoConfig()
  const figures = useFitFigures()
  const u = width / 1080
  const tall = height / width > 1.5
  const index = Math.min(props.poster ?? 0, props.features.length)
  const feature = index === 0 ? props.features[0] : props.features[index - 1]
  const headline = index === 0 ? props.hook : feature
  const look = lookOf(props.look, 'brand')
  // A light accent (the app's amber) disappears on cream: the look's copper is used there.
  const accentColor = look.ambient ? props.accentColor || look.accent : look.accent
  const align = look.start ? 'start' : 'center'
  const chips = props.features.map((f) => f.chip).filter(Boolean).slice(0, 3)
  const drawn = drawnPieces(index === 0 && props.hero ? props.hero : feature)
  const stack = drawn && drawn.length > 1 && drawn.filter((p) => !WIDE.includes(p.type)).length === 1

  return (
    <AbsoluteFill
      style={{
        ...font,
        background: look.background,
        direction: props.lang === 'ar' ? 'rtl' : 'ltr',
        alignItems: look.start ? 'stretch' : 'center',
        padding: `${(tall ? 120 : 70) * u}px ${70 * u}px`,
        gap: 36 * u,
        color: look.text,
      }}
    >
      <Fonts />
      {look.ambient && <Ambient />}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16 * u,
          padding: `${10 * u}px ${24 * u}px ${10 * u}px ${12 * u}px`,
          borderRadius: 999,
          ...look.pill,
          alignSelf: look.start ? 'flex-start' : undefined,
          fontSize: 30 * u,
          fontWeight: 700,
        }}
      >
        {props.logo && <Img src={staticFile(props.logo)} style={{ width: 48 * u, height: 48 * u, borderRadius: 12 * u }} />}
        {props.appName}
      </div>
      <Headline
        size={(tall ? 92 : 80) * u * (look.start ? 1.08 : 1)}
        maxWidth={width - 140 * u}
        style={{ fontWeight: 900, lineHeight: 1.2, textAlign: align, color: look.title, marginInline: look.start ? 0 : 'auto' }}
        lines={headline.headline}
        accent={headline.accent}
        accentColor={accentColor}
      />
      {(index === 0 ? props.tagline : feature.caption) && (
        <div style={{ fontSize: 34 * u, color: look.muted, textAlign: align, maxWidth: 880 * u }}>
          {index === 0 ? props.tagline : feature.caption}
        </div>
      )}
      {/* Positioned above the ambient layer so its sparkles never land on a card. */}
      <div
        ref={figures}
        className={`poster-pieces${stack ? ' stack' : ''}`}
        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0, position: 'relative', zIndex: 1 }}
      >
        <style>{posterCss}</style>
        {drawn ? (
          // The hero poster shows `hero.pieces` when given, else the first feature's.
          <DrawnCollage
            list={drawn}
            appColor={props.appColor}
            width={width * (tall ? 0.86 : 0.8)}
            height={height * (tall ? 0.5 : index === 0 && chips.length ? 0.36 : 0.42)}
            maxZoom={tall ? 1.7 : 1.5}
            still
          />
        ) : tall && feature.mobileScreenshot ? (
          <PhoneFrame src={feature.mobileScreenshot} height={height * 0.46} />
        ) : (
          // 4:5 has room for a ~0.66-wide window under the copy; story fits wider.
          <BrowserFrame src={feature.screenshot} width={width * (tall ? 0.86 : index === 0 && chips.length ? 0.62 : 0.68)} url={props.domain} />
        )}
      </div>
      {index === 0 && chips.length > 0 && (
        <div style={{ display: 'flex', gap: 14 * u, flexWrap: 'wrap', justifyContent: look.start ? 'flex-start' : 'center' }}>
          {chips.map((chip) => (
            <div key={chip} style={{ fontSize: 26 * u, padding: `${10 * u}px ${20 * u}px`, borderRadius: 999, ...look.pill }}>
              {chip}
            </div>
          ))}
        </div>
      )}
      {/* No call-to-action button on posters: only the domain closes the poster. */}
      {props.domain && <div style={{ fontSize: 30 * u, color: look.muted, direction: 'ltr', alignSelf: look.start ? 'flex-start' : undefined }}>{props.domain}</div>}
    </AbsoluteFill>
  )
}
