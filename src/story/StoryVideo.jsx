import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion'
import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { getAudioDurationInSeconds, getImageDimensions } from '@remotion/media-utils'
import { MUSIC_FILE } from '../copy.mjs'
import { colors, font, Fonts, FPS } from '../theme'
import { Backdrop, EndCard, Rise, Title, useEnter } from '../components/EndCard'
import { SlideVisual } from '../listing/ListingVideo'
import { drawnPieces } from '../../scripts/lib/pieces.mjs'
import { Person } from './Characters'

// A problem-then-solution video of an app, full size (16:9), told with made-up illustrated
// people: a late-night opening where chips pile up around a store owner, BannAi's wordmark
// landing on the spoken name, then the app's slides (its captures) with a character each,
// then the standard end card. Text and voice come from `story` in the listing file.

const TRANSITION = 12
const VOICE_DELAY = 10
const INTRO_VO_AT = 2 * FPS
const FIRST_CHIPS = [0, 27, 54] // 0.0s, 0.9s, 1.8s
const CASCADE_START = 3 * FPS
const CASCADE_GAP = 9 // faster: a chip every 0.3s
const PULSE = 'audio/sfx/pulse.wav'
const LOGO_LIGHT = 'logo-light.svg'
const SLIDE_BASE = 9 * FPS
const END_BASE = 7 * FPS
const SCENES = [
  { kind: 'owner', mood: 'happy' },
  { kind: 'shopper', mood: 'calm' },
  { kind: 'owner', mood: 'happy' },
]

const total = (frames) => frames.reduce((a, b) => a + b, 0) - TRANSITION * (frames.length - 1)
const chipFrames = () => [...FIRST_CHIPS, ...[0, 1, 2, 3, 4].map((i) => CASCADE_START + i * CASCADE_GAP)]

export const calculateStoryMetadata = async ({ props }) => {
  const seconds = await Promise.all(props.voice.map((f) => getAudioDurationInSeconds(staticFile(f))))
  // The wordmark lands as the spoken name ends (the line closes on it); never before 5.0s of the cut.
  const brandAt = Math.max(5 * FPS, INTRO_VO_AT + Math.floor((seconds[0] - 0.7) * FPS))
  const intro = brandAt + 2 * FPS
  const slides = [1, 2, 3].map((i) => Math.max(SLIDE_BASE, Math.ceil(seconds[i] * FPS) + VOICE_DELAY + TRANSITION * 2 + 10))
  const end = Math.max(END_BASE, Math.ceil(seconds[4] * FPS) + VOICE_DELAY + TRANSITION * 2 + 10)
  const frames = [intro, ...slides, end]
  const scenes = await Promise.all(
    props.slides.slice(0, 3).map(async (slide) => ({
      appColor: props.appColor,
      ...slide,
      lang: props.lang,
      crops: await Promise.all(
        (drawnPieces(slide) ? [] : slide.crops || []).map(async (crop) => {
          const { width, height } = await getImageDimensions(staticFile(crop.src))
          return { x: 0, y: 0, w: width, h: height, ...crop, imageWidth: width }
        }),
      ),
    })),
  )
  return { durationInFrames: total(frames), props: { ...props, scenes, frames, brandAt } }
}

const Chip = ({ text, at, style }) => {
  const frame = useCurrentFrame()
  const p = useEnter(at, 14)
  const typed = Math.max(0, Math.min(1, (frame - at) / 14))
  const letters = Array.from(text)
  const count = Math.ceil(letters.length * typed)
  if (frame < at) return null
  return (
    <div
      style={{
        position: 'absolute',
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px) scale(${0.9 + p * 0.1})`,
        background: '#fff',
        color: colors.brandDark,
        fontSize: 36,
        fontWeight: 700,
        padding: '18px 30px',
        borderRadius: 18,
        boxShadow: '0 18px 40px rgba(0,0,0,.35)',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {letters.slice(0, count).join('')}
      <span style={{ visibility: 'hidden' }}>{letters.slice(count).join('')}</span>
    </div>
  )
}

// Eight spots around the desk: four down each side, so the middle stays free for her.
const SPOTS = [
  { left: 70, top: 170, rotate: -2 },
  { right: 70, top: 120, rotate: 2 },
  { left: 130, top: 360, rotate: 1.5 },
  { right: 120, top: 330, rotate: -2 },
  { left: 60, top: 530, rotate: -1.5 },
  { right: 80, top: 540, rotate: 2 },
  { left: 30, top: 700, rotate: 2 },
  { right: 130, top: 760, rotate: -1.5 },
]

const Intro = ({ story, brandAt }) => {
  const frame = useCurrentFrame()
  const hit = useEnter(brandAt, 12)
  const dim = interpolate(frame, [brandAt - 4, brandAt + 14], [1, 0.18], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const tired = frame < brandAt
  return (
    <AbsoluteFill style={{ background: `radial-gradient(60% 55% at 50% 62%, ${colors.heroMid} 0%, ${colors.brandDark} 75%)` }}>
      {/* the small wordmark, top corner, from the first frame */}
      <div style={{ position: 'absolute', top: 36, insetInlineStart: 56, opacity: 1 - hit }}>
        <Img src={staticFile(LOGO_LIGHT)} style={{ height: 84 }} />
      </div>
      {/* laptop light */}
      <div style={{ position: 'absolute', left: 560, top: 440, width: 800, height: 700, background: 'radial-gradient(closest-side, #CFE9FF55, transparent)' }} />
      {/* her, at the desk */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
        <Person kind="owner" mood={tired ? 'tired' : 'calm'} glow height={620} />
      </div>
      <div style={{ position: 'absolute', left: 540, right: 540, top: 880, height: 260, background: '#2A3F31', borderRadius: '26px 26px 0 0' }} />
      <div style={{ position: 'absolute', left: 690, right: 690, top: 790, height: 230, background: '#C9CDD6', borderRadius: 16, boxShadow: '0 -10px 60px #CFE9FF66' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          <div style={{ width: 54, height: 54, borderRadius: '50%', background: '#B3B8C4' }} />
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
        {story.chips.map((text, i) => (
          <Chip key={i} text={text} at={chipFrames()[i]} style={SPOTS[i]} />
        ))}
      </div>
      {/* the full-size wordmark, on the spoken name */}
      {frame >= brandAt && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Img src={staticFile(LOGO_LIGHT)} style={{ height: 380, opacity: hit, transform: `scale(${0.7 + hit * 0.3})` }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  )
}

const SlideScene = ({ slide, scene, accentColor, frames }) => {
  const frame = useCurrentFrame()
  const push = drawnPieces(slide) ? 1 : interpolate(frame, [0, frames], [1, 1.025])
  return (
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
      <Backdrop />
      <div style={{ position: 'relative', width: 600, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <Title lines={slide.headline} accent={slide.accent} size={62} maxWidth={600} />
        <Rise delay={18} style={{ fontSize: 32, color: colors.mutedInk, lineHeight: 1.5 }}>{slide.subhead}</Rise>
        <Rise delay={26} distance={60} style={{ marginTop: 10 }}>
          <Person kind={scene.kind} mood={scene.mood} height={360} />
        </Rise>
      </div>
      <div style={{ position: 'relative', transform: `scale(${push})` }}>
        <SlideVisual slide={slide} width={1100} height={900} />
      </div>
    </AbsoluteFill>
  )
}

export const StoryVideo = (props) => {
  const { frames = [], voice = [], brandAt, story, scenes = [] } = props
  if (!frames.length) return null
  const accentColor = props.accentColor || colors.amber
  const starts = frames.map((_, i) => total(frames.slice(0, i + 1)) - frames[i])
  const all = [
    <Intro story={story} brandAt={brandAt} />,
    ...scenes.map((slide, i) => <SlideScene slide={slide} scene={SCENES[i]} accentColor={accentColor} frames={frames[i + 1]} />),
    <EndCard appName={props.appName} logo={props.logo} lang={props.lang} accentColor={accentColor} {...props.end} />,
  ]
  const end = total(frames)
  return (
    <AbsoluteFill style={{ ...font, direction: props.lang === 'ar' ? 'rtl' : 'ltr', color: colors.ink, background: colors.brandDark }}>
      <Fonts />
      <Audio loop src={staticFile(MUSIC_FILE)} volume={(f) => 0.14 * interpolate(f, [0, 20, end - 45, end], [0, 1, 1, 0], { extrapolateRight: 'clamp' })} />
      {chipFrames().map((at) => (
        <Sequence key={at} from={at}>
          <Audio src={staticFile(PULSE)} volume={0.5} />
        </Sequence>
      ))}
      {voice.map((file, i) => (
        <Sequence key={file} from={i === 0 ? INTRO_VO_AT : starts[i] + VOICE_DELAY}>
          <Audio src={staticFile(file)} />
        </Sequence>
      ))}
      <TransitionSeries>
        {all.flatMap((scene, i) => [
          <TransitionSeries.Sequence key={`s-${i}`} durationInFrames={frames[i]}>
            {scene}
          </TransitionSeries.Sequence>,
          i < all.length - 1 && <TransitionSeries.Transition key={`t-${i}`} presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />,
        ])}
      </TransitionSeries>
    </AbsoluteFill>
  )
}
