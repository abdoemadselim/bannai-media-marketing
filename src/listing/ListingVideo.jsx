import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { slide as slideIn } from '@remotion/transitions/slide'
import { getAudioDurationInSeconds, getImageDimensions } from '@remotion/media-utils'
import { MUSIC_FILE, SFX } from '../copy.mjs'
import { colors, font, Fonts, FPS } from '../theme'
import { sceneSlides } from './scenes.mjs'

// An app's marketplace video, built from the same listing file as its slide
// images: one scene per slide (its captures fly in beside the copy), then the
// closing card. `reel` is 9:16 and short; `full` is 16:9, about a minute.

const SCENE_FRAMES = { reel: 4.5 * FPS, full: 10.5 * FPS }
const END_FRAMES = { reel: 4 * FPS, full: 7 * FPS }
const TRANSITION = 12
const VOICE_DELAY = 10

const total = (frames) => frames.reduce((a, b) => a + b, 0) - TRANSITION * (frames.length - 1)

export const calculateListingMetadata = async ({ props }) => {
  const slides = await Promise.all(
    sceneSlides(props, props.format).map(async (slide) => ({
      ...slide,
      crops: await Promise.all(
        slide.crops.map(async (crop) => {
          const { width, height } = await getImageDimensions(staticFile(crop.src))
          return { x: 0, y: 0, w: width, h: height, ...crop, imageWidth: width }
        }),
      ),
    })),
  )
  const base = [...slides.map(() => SCENE_FRAMES[props.format]), END_FRAMES[props.format]]
  // A spoken line longer than its scene stretches the scene.
  const frames = await Promise.all(
    base.map(async (length, i) => {
      if (!props.voice?.[i]) return Math.round(length)
      const seconds = await getAudioDurationInSeconds(staticFile(props.voice[i]))
      return Math.max(Math.round(length), Math.ceil(seconds * FPS) + VOICE_DELAY + TRANSITION * 2)
    }),
  )
  return { durationInFrames: total(frames), props: { ...props, scenes: slides, frames } }
}

const useEnter = (delay, damping = 16) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - delay, fps, config: { damping } })
}

const Rise = ({ delay, distance = 36, style, children }) => {
  const p = useEnter(delay)
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * distance}px)`, ...style }}>{children}</div>
}

const Backdrop = () => {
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

const Brand = ({ props, size }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.5, fontSize: size, fontWeight: 700 }}>
    <Img src={staticFile(props.logo)} style={{ width: size * 1.7, height: size * 1.7, borderRadius: size * 0.4 }} />
    {props.appName}
  </div>
)

const Title = ({ lines, accent, accentColor, size, delay = 4 }) => {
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

const Collage = ({ crops, width, height }) => (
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
  const { width, height } = useVideoConfig()
  const reel = height > width
  const push = interpolate(frame, [0, frames], [1, 1.035])
  const copy = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: reel ? 'center' : 'flex-start', textAlign: reel ? 'center' : 'start', width: reel ? width - 140 : 760 }}>
      <Rise delay={0}>
        <Brand props={slide} size={reel ? 40 : 34} />
      </Rise>
      <Title lines={slide.headline} accent={slide.accent} accentColor={accentColor} size={reel ? 82 : 70} />
      {slide.subhead && (
        <Rise delay={18} style={{ fontSize: reel ? 40 : 34, color: colors.mutedInk, lineHeight: 1.6 }}>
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
        <Collage crops={slide.crops} width={reel ? width - 100 : 980} height={reel ? 1050 : 880} />
      </div>
    </AbsoluteFill>
  )
}

const EndScene = ({ props, accentColor }) => {
  const { width, height } = useVideoConfig()
  const reel = height > width
  const button = useEnter(26, 12)
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 54, textAlign: 'center', padding: 80 }}>
      <Backdrop />
      <Rise delay={2} style={{ position: 'relative' }}>
        <Brand props={props} size={52} />
      </Rise>
      <div style={{ position: 'relative' }}>
        <Title lines={props.end.headline} accent={props.end.accent} accentColor={accentColor} size={reel ? 88 : 92} delay={8} />
      </div>
      <div style={{ position: 'relative', transform: `scale(${button})`, background: colors.brandDark, color: colors.cream, fontSize: 46, fontWeight: 700, padding: '26px 70px', borderRadius: 22 }}>
        {props.end.button}
      </div>
    </AbsoluteFill>
  )
}

export const ListingVideo = (props) => {
  const { scenes = [], frames = [], voice } = props
  if (!frames.length) return null
  const accentColor = props.accentColor || colors.amber
  const starts = frames.map((_, i) => total(frames.slice(0, i + 1)) - frames[i])
  const all = [
    ...scenes.map((slide, i) => <SlideScene slide={slide} accentColor={accentColor} frames={frames[i]} />),
    <EndScene props={props} accentColor={accentColor} />,
  ]
  const end = total(frames)
  const music = voice ? 0.14 : 0.4
  return (
    <AbsoluteFill style={{ ...font, direction: props.lang === 'ar' ? 'rtl' : 'ltr', color: colors.ink, background: colors.cream }}>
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
  )
}
