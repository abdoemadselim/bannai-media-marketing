import { useLayoutEffect, useRef, useState } from 'react'
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { slide as slideIn } from '@remotion/transitions/slide'
import { getAudioDurationInSeconds, getImageDimensions } from '@remotion/media-utils'
import { MUSIC_FILE, SFX } from '../copy.mjs'
import { colors, font, Fonts, FPS, lookOf } from '../theme'
import { sceneSlides } from './scenes.mjs'
import { BuilderScene } from './BuilderScene'
import { StepsScene } from './StepsScene'
import { SupportScene } from './SupportScene'
import { TutorialScene } from './TutorialScene'
import { MarketplaceScene } from './MarketplaceScene'
import { HookScene } from './HookScene'
import { Backdrop, Brand, EndCard, LookContext, Rise, Title, useEnter, useLook } from '../components/EndCard'
import { drawnPieces, pieceHtml, piecesCss, WIDE } from '../../scripts/lib/pieces.mjs'

// An app's marketplace video, built from the same listing file as its slide
// images: one scene per slide (its captures fly in beside the copy), then the
// closing card. `reel` is 9:16 and short; `full` is 16:9, about a minute.

// A reel scene leaves room for a spoken line that names a feature and its result (a longer line stretches it).
const SCENE_FRAMES = { reel: 6 * FPS, full: 10.5 * FPS }
const END_FRAMES = { reel: 4 * FPS, full: 7 * FPS }
const TRANSITION = 12
const VOICE_DELAY = 10

const total = (frames) => frames.reduce((a, b) => a + b, 0) - TRANSITION * (frames.length - 1)

export const calculateListingMetadata = async ({ props }) => {
  const slides = await Promise.all(
    sceneSlides(props, props.format).map(async (slide) => ({
      ...slide,
      crops: await Promise.all(
        (drawnPieces(slide) ? [] : slide.crops || []).map(async (crop) => {
          const { width, height } = await getImageDimensions(staticFile(crop.src))
          return { x: 0, y: 0, w: width, h: height, ...crop, imageWidth: width }
        }),
      ),
    })),
  )
  // A slide's `seconds` sets its own length (a builder scene shows several apps).
  const base = [...slides.map((s) => (s.seconds ? s.seconds * FPS : SCENE_FRAMES[props.format])), END_FRAMES[props.format]]
  // A spoken line longer than its scene stretches the scene.
  const frames = await Promise.all(
    base.map(async (length, i) => {
      if (!props.voice?.[i]) return Math.round(length)
      const seconds = await getAudioDurationInSeconds(staticFile(props.voice[i]))
      return Math.max(Math.round(length), Math.ceil(seconds * FPS) + VOICE_DELAY + TRANSITION * 2)
    }),
  )
  // A builder or steps scene voiced as a dialogue shows each app or step on the turn that names it:
  // the frame each turn starts at, from the take's `<file>.json`.
  const scenes = await Promise.all(
    slides.map(async (slide, i) => {
      if (!(slide.hook || slide.builder || slide.steps || slide.support || slide.tutorial) || !props.voice?.[i]) return slide
      const res = await fetch(staticFile(props.voice[i].replace(/\.mp3$/, '.json'))).catch(() => null)
      if (!res?.ok) return slide
      const { turns } = await res.json()
      return { ...slide, turnFrames: turns.map((s) => VOICE_DELAY + Math.round(s * FPS)) }
    }),
  )
  return { durationInFrames: total(frames), props: { ...props, scenes, frames } }
}

const MAX_SCALE = 1.5

// Tries one and two columns and keeps the arrangement that shows the cards largest.
function arrange(crops, width, height, gap) {
  const options = [1, 2].filter((n) => n <= crops.length).map((count) => {
    const cols = Array.from({ length: count }, () => [])
    const heights = Array(count).fill(0)
    const colWidth = (width - gap * (count - 1)) / count
    for (const crop of crops) {
      const i = heights.indexOf(Math.min(...heights))
      const w = Math.min(colWidth, crop.w * MAX_SCALE)
      const h = (w * crop.h) / crop.w
      cols[i].push({ ...crop, width: w, height: h })
      heights[i] += h + gap
    }
    const sized = cols.map((col) => {
      const gaps = gap * (col.length - 1)
      const fit = Math.min(1, (height - gaps) / col.reduce((sum, c) => sum + c.height, 0))
      return col.map((c) => ({ ...c, width: c.width * fit, height: c.height * fit }))
    })
    const area = sized.flat().reduce((sum, c) => sum + c.width * c.height, 0)
    return { sized, area }
  })
  return options.sort((a, b) => b.area - a.area)[0].sized
}

const Card = ({ crop, delay }) => {
  const frame = useCurrentFrame()
  const p = useEnter(delay, 15)
  const scale = crop.width / crop.w
  const float = Math.sin((frame + delay * 7) / 38) * 5
  return (
    <div style={{ position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 120 + float}px) scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
      <div style={{ position: 'relative', overflow: 'hidden', width: crop.width, height: crop.height, borderRadius: 26, background: colors.white, boxShadow: '0 24px 60px rgba(20,39,28,0.18)' }}>
        <Img src={staticFile(crop.src)} style={{ position: 'absolute', maxWidth: 'none', width: crop.imageWidth * scale, left: -crop.x * scale, top: -crop.y * scale }} />
      </div>
      {crop.label && (
        <div style={{ position: 'absolute', top: -34, insetInlineStart: 26, whiteSpace: 'nowrap', background: colors.brandDark, color: colors.cream, fontSize: 26, fontWeight: 700, padding: '6px 20px', borderRadius: 12 }}>
          {crop.label}
        </div>
      )}
    </div>
  )
}

export const Collage = ({ crops, width, height }) => (
  <div style={{ width, height, display: 'flex', gap: 48, alignItems: 'center', justifyContent: 'center' }}>
    {arrange(crops, width, height, 48).map((col, i) => (
      <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 48, alignItems: 'center' }}>
        {col.map((crop, j) => (
          <Card key={`${crop.src}-${crop.y}`} crop={crop} delay={16 + (i + j * 2) * 8} />
        ))}
      </div>
    ))}
  </div>
)

// The illustrative cards (a slide's or ad feature's `pieces`), the same ones the slides and posters
// show (`still` for posters: no entrance). Laid out at a natural width, measured once the fonts are in, then zoomed (as type size, so
// it reflows) to the largest size that fits the box, before the frame is drawn.
export const DrawnCollage = ({ list, width, height, appColor, maxZoom = 2.5, still = false }) => {
  const grid = useRef(null)
  const [handle] = useState(() => delayRender('fit pieces'))
  // A tall box stacks up to three cards in one column.
  const single = list.length === 1 || (list.length <= 3 && height > width * 0.9 && !list.some((p) => WIDE.includes(p.type)))
  useLayoutEffect(() => {
    document.fonts.ready.then(() => {
      const el = grid.current
      el.style.zoom = 1
      const natural = el.getBoundingClientRect()
      el.style.zoom = Math.min(width / natural.width, height / natural.height, maxZoom)
      continueRender(handle)
    }, cancelRender)
  }, [handle, height, width, maxZoom])
  return (
    <div style={{ width, height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{piecesCss}</style>
      <div ref={grid} className={`grid${single ? ' single' : ''}`} style={{ width: single ? 520 : 960, ...(appColor ? { '--app': appColor } : {}) }}>
        {list.map((p, i) => (
          <div key={i} style={{ columnSpan: WIDE.includes(p.type) ? 'all' : undefined, ...(p.color ? { '--app': p.color } : {}) }}>
            {still ? <div dangerouslySetInnerHTML={{ __html: pieceHtml(p, { imageUrl: staticFile }) }} /> : <DrawnCard delay={16 + i * 8} html={pieceHtml(p, { imageUrl: staticFile })} />}
          </div>
        ))}
      </div>
    </div>
  )
}

// Rises in once, then holds still: no floating, no scaling, so the drawn text stays crisp.
const DrawnCard = ({ html, delay }) => {
  const p = useEnter(delay, 18)
  return <div style={{ opacity: Math.min(1, p * 1.4), transform: p < 0.999 ? `translateY(${Math.round((1 - p) * 90)}px)` : undefined }} dangerouslySetInnerHTML={{ __html: html }} />
}

/** A slide's visual: its drawn pieces, or its screenshot crops when it has none (or `useScreenshots`). */
export const SlideVisual = ({ slide, width, height, appColor }) => {
  const drawn = drawnPieces(slide)
  return drawn ? <DrawnCollage list={drawn} width={width} height={height} appColor={appColor || slide.appColor} /> : <Collage crops={slide.crops} width={width} height={height} />
}

const Benefits = ({ items, accentColor, sceneFrames }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
    {items.map((item, i) => (
      // Revealed one by one across the first two thirds of the scene.
      <Rise key={item} delay={36 + i * Math.floor((sceneFrames * 0.55) / items.length)} distance={24} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 36, fontWeight: 700 }}>
        <span style={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', background: accentColor, display: 'grid', placeItems: 'center', fontSize: 26 }}>✓</span>
        {item}
      </Rise>
    ))}
  </div>
)

const SlideScene = ({ slide, accentColor, frames }) => {
  const frame = useCurrentFrame()
  const look = useLook()
  const { width, height } = useVideoConfig()
  const reel = height > width
  // A slow push-in on screenshots only: drawn text shimmers when it scales frame by frame.
  const push = drawnPieces(slide) ? 1 : interpolate(frame, [0, frames], [1, 1.035])
  const copy = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: reel ? 'center' : 'flex-start', textAlign: reel ? 'center' : 'start', width: reel ? width - 140 : 760 }}>
      <Rise delay={0}>
        <Brand props={slide} size={reel ? 40 : 34} />
      </Rise>
      <Title lines={slide.headline} accent={slide.accent} size={reel ? 82 : 70} maxWidth={reel ? width - 140 : 760} />
      {slide.subhead && (
        <Rise delay={18} style={{ fontSize: reel ? 40 : 34, color: look.muted, lineHeight: 1.6 }}>
          {slide.subhead}
        </Rise>
      )}
      {!reel && <Benefits items={slide.benefits} accentColor={accentColor} sceneFrames={frames} />}
    </div>
  )
  return (
    <AbsoluteFill style={{ flexDirection: reel ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: reel ? 90 : 60 }}>
      <Backdrop />
      <div style={{ position: 'relative' }}>{copy}</div>
      <div style={{ position: 'relative', transform: `scale(${push})` }}>
        <SlideVisual slide={slide} width={reel ? width - 100 : 980} height={reel ? 1000 : 880} />
      </div>
    </AbsoluteFill>
  )
}

const reelOf = (props) => props.format === 'reel'

export const ListingVideo = (props) => {
  const { scenes = [], frames = [], voice } = props
  if (!frames.length) return null
  const accentColor = props.accentColor || colors.amber
  // `look` comes from the direction (directions.json); a listing without one stays cream.
  const look = lookOf(props.look)
  const starts = frames.map((_, i) => total(frames.slice(0, i + 1)) - frames[i])
  const all = [
    ...scenes.map((slide, i) => (slide.hook && !reelOf(props) ? <HookScene slide={slide} frames={frames[i]} /> : slide.tutorial?.scene === 'marketplace' ? <MarketplaceScene slide={slide} frames={frames[i]} /> : slide.tutorial ? <TutorialScene slide={slide} frames={frames[i]} /> : slide.builder && !reelOf(props) ? <BuilderScene slide={slide} frames={frames[i]} /> : slide.steps && !reelOf(props) ? <StepsScene slide={slide} frames={frames[i]} /> : slide.support && !reelOf(props) ? <SupportScene slide={slide} frames={frames[i]} /> : <SlideScene slide={slide} accentColor={accentColor} frames={frames[i]} />)),
    <EndCard appName={props.appName} logo={props.logo} logoLight={props.logoLight} lang={props.lang} accentColor={accentColor} {...props.end} />,
  ]
  const end = total(frames)
  const music = voice ? 0.14 : 0.4
  return (
    <LookContext.Provider value={look}>
    <AbsoluteFill style={{ ...font, ...(props.font && { '--font': `'${props.font}'`, '--title-weight': props.titleWeight || 800 }), direction: props.lang === 'ar' ? 'rtl' : 'ltr', color: look.text, background: look.background }}>
      <Fonts />
      <Audio loop src={staticFile(MUSIC_FILE)} volume={(f) => music * interpolate(f, [0, 20, end - 45, end], [0, 1, 1, 0], { extrapolateRight: 'clamp' })} />
      {voice?.map((file, i) => (
        <Sequence key={file} from={starts[i] + VOICE_DELAY}>
          <Audio src={staticFile(file)} />
        </Sequence>
      ))}
      {starts.slice(1).map((from) => (
        <Sequence key={from} from={from - 4} durationInFrames={TRANSITION * 2}>
          <Audio src={staticFile(SFX.whoosh.file)} volume={0.35} />
        </Sequence>
      ))}
      <TransitionSeries>
        {all.flatMap((scene, i) => [
          <TransitionSeries.Sequence key={`s-${i}`} durationInFrames={frames[i]}>
            {scene}
          </TransitionSeries.Sequence>,
          i < all.length - 1 && (
            <TransitionSeries.Transition key={`t-${i}`} presentation={i % 2 ? slideIn({ direction: 'from-bottom' }) : fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />
          ),
        ])}
      </TransitionSeries>
    </AbsoluteFill>
    </LookContext.Provider>
  )
}
