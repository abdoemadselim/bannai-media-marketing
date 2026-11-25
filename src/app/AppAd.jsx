import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { slide } from '@remotion/transitions/slide'
import { getAudioDurationInSeconds } from '@remotion/media-utils'
import { Ambient } from '../components/Ambient'
import { Headline } from '../components/Headline'
import { MUSIC_FILE, SFX } from '../copy.mjs'
import { colors, font, Fonts, heroBackground } from '../theme'
import { BrowserFrame, PhoneFrame } from './frames'

// A data-driven ad for one standalone app: hook → one scene per feature (a
// real screenshot) → end card with "Install on Salla". Everything comes from
// props (see example.json), written by the salla-standalone skill, so any app
// gets an ad without new code. Works at 4:5, 9:16 and 16:9.

const HOOK_FRAMES = 120
const FEATURE_FRAMES = 150
const END_FRAMES = 130
const TRANSITION_FRAMES = 12

const sceneFrames = (props) => [HOOK_FRAMES, ...props.features.map(() => FEATURE_FRAMES), END_FRAMES]

export const appAdFrames = (props) => {
  const frames = sceneFrames(props)
  return frames.reduce((a, b) => a + b, 0) - TRANSITION_FRAMES * (frames.length - 1)
}

const voFile = (props, i) => (props.voiceover ? `apps/${props.slug}/vo-${props.lang}-${i}.mp3` : null)

export const calculateAppAdMetadata = async ({ props }) => {
  const files = [MUSIC_FILE, SFX.whoosh.file, SFX.pop.file, ...sceneFrames(props).map((_, i) => voFile(props, i))].filter(Boolean)
  const entries = await Promise.all(
    files.map(async (file) => {
      try {
        await getAudioDurationInSeconds(staticFile(file))
        return [file, true]
      } catch {
        return [file, false]
      }
    }),
  )
  return { durationInFrames: appAdFrames(props), props: { ...props, available: Object.fromEntries(entries) } }
}

const useLayout = () => {
  const { width, height } = useVideoConfig()
  const u = width / 1080
  const landscape = width > height
  const tall = height / width > 1.5
  return { width, height, u, landscape, tall }
}

const Accent = ({ props }) => props.accentColor || colors.amber

const AppBadge = ({ props, scale = 1, delay = 0 }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { u } = useLayout()
  const p = spring({ frame: frame - delay, fps, config: { damping: 14 } })
  return (
    <div
      style={{
        ...font,
        display: 'flex',
        alignItems: 'center',
        gap: 18 * u * scale,
        padding: `${12 * u * scale}px ${26 * u * scale}px ${12 * u * scale}px ${14 * u * scale}px`,
        borderRadius: 999,
        background: 'rgba(251,247,240,0.12)',
        border: '1.5px solid rgba(251,247,240,0.25)',
        color: colors.cream,
        fontSize: 34 * u * scale,
        fontWeight: 700,
        opacity: p,
        transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})`,
      }}
    >
      {props.logo && (
        <Img src={staticFile(props.logo)} style={{ width: 56 * u * scale, height: 56 * u * scale, borderRadius: 14 * u * scale }} />
      )}
      {props.appName}
    </div>
  )
}

const HookScene = ({ props }) => {
  const frame = useCurrentFrame()
  const { u } = useLayout()
  const sub = interpolate(frame, [30, 50], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ background: heroBackground, alignItems: 'center', justifyContent: 'center', gap: 60 * u, padding: 80 * u }}>
      <Ambient />
      <AppBadge props={props} delay={2} />
      <Headline
        lines={props.hook.headline}
        accent={props.hook.accent}
        accentColor={Accent({ props })}
        color={colors.cream}
        delay={10}
        style={{ fontSize: 96 * u }}
      />
      {props.tagline && (
        <div style={{ ...font, color: colors.cream, opacity: sub * 0.85, fontSize: 40 * u, textAlign: 'center', maxWidth: 900 * u }}>
          {props.tagline}
        </div>
      )}
    </AbsoluteFill>
  )
}

const FeatureScene = ({ props, feature }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { u, width, height, landscape, tall } = useLayout()
  const enter = spring({ frame: frame - 14, fps, config: { damping: 16 } })
  // Slow push-in, so a still screenshot feels alive.
  const zoom = interpolate(frame, [0, FEATURE_FRAMES], [1, 1.06])
  const usePhone = tall && feature.mobileScreenshot
  const shot = usePhone ? (
    <PhoneFrame src={feature.mobileScreenshot} height={height * 0.58} />
  ) : (
    <BrowserFrame src={feature.screenshot} width={landscape ? width * 0.52 : width * 0.88} url={props.domain} />
  )
  const caption = feature.caption && (
    <div style={{ ...font, color: colors.cream, opacity: 0.85 * enter, fontSize: 36 * u, textAlign: landscape ? 'start' : 'center' }}>
      {feature.caption}
    </div>
  )
  return (
    <AbsoluteFill
      style={{
        background: heroBackground,
        flexDirection: landscape ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: (landscape ? 70 : 54) * u,
        padding: 70 * u,
      }}
    >
      <Ambient sparkles={false} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 * u, maxWidth: landscape ? width * 0.36 : undefined }}>
        <Headline
          lines={feature.headline}
          accent={feature.accent}
          accentColor={Accent({ props })}
          color={colors.cream}
          delay={2}
          style={{ fontSize: (landscape ? 64 : 76) * u, textAlign: landscape ? 'start' : 'center' }}
        />
        {caption}
      </div>
      <div
        style={{
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [80 * u, 0])}px) scale(${zoom})`,
        }}
      >
        {shot}
      </div>
    </AbsoluteFill>
  )
}

const EndScene = ({ props }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const { u } = useLayout()
  const cta = spring({ frame: frame - 26, fps, config: { damping: 12 } })
  const footer = interpolate(frame, [40, 60], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ background: heroBackground, alignItems: 'center', justifyContent: 'center', gap: 56 * u, padding: 80 * u }}>
      <Ambient />
      <AppBadge props={props} scale={1.25} delay={4} />
      <Headline
        lines={props.endCard.headline}
        accent={props.endCard.accent}
        accentColor={Accent({ props })}
        color={colors.cream}
        delay={10}
        style={{ fontSize: 88 * u }}
      />
      <div
        style={{
          ...font,
          background: colors.cream,
          color: colors.brand,
          fontSize: 44 * u,
          fontWeight: 700,
          padding: `${26 * u}px ${60 * u}px`,
          borderRadius: 20 * u,
          boxShadow: '0 12px 30px rgba(20,39,28,0.35)',
          transform: `scale(${cta})`,
        }}
      >
        {props.endCard.button}
      </div>
      <div style={{ ...font, color: colors.cream, opacity: footer, textAlign: 'center' }}>
        <div style={{ fontSize: 34 * u, direction: 'ltr' }}>{props.domain}</div>
        {props.builtWith && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 * u, marginTop: 26 * u, fontSize: 26 * u, opacity: 0.75 }}>
            {props.builtWith}
            <Img src={staticFile('logo-light.svg')} style={{ height: 34 * u }} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  )
}

const TRANSITIONS = [slide({ direction: 'from-bottom' }), fade(), slide({ direction: 'from-right' })]

export const AppAd = (props) => {
  const { available = {} } = props
  const frames = sceneFrames(props)
  const starts = frames.map((_, i) => frames.slice(0, i).reduce((a, b) => a + b, 0) - TRANSITION_FRAMES * i)
  const scenes = [
    <HookScene props={props} />,
    ...props.features.map((feature) => <FeatureScene props={props} feature={feature} />),
    <EndScene props={props} />,
  ]
  const hasVo = frames.some((_, i) => available[voFile(props, i)])
  return (
    <AbsoluteFill style={{ direction: props.lang === 'ar' ? 'rtl' : 'ltr', background: colors.brand }}>
      <Fonts />
      {available[MUSIC_FILE] && <Audio src={staticFile(MUSIC_FILE)} volume={hasVo ? 0.18 : 0.4} />}
      {frames.map((_, i) => {
        const vo = voFile(props, i)
        return vo && available[vo] ? (
          <Sequence key={`vo-${i}`} from={starts[i] + 8}>
            <Audio src={staticFile(vo)} />
          </Sequence>
        ) : null
      })}
      {available[SFX.whoosh.file] &&
        starts.slice(1).map((from) => (
          <Sequence key={`w-${from}`} from={from - 4} durationInFrames={TRANSITION_FRAMES * 2}>
            <Audio src={staticFile(SFX.whoosh.file)} volume={0.45} />
          </Sequence>
        ))}
      <TransitionSeries>
        {scenes.flatMap((scene, i) => [
          <TransitionSeries.Sequence key={`s-${i}`} durationInFrames={frames[i]}>
            {scene}
          </TransitionSeries.Sequence>,
          i < scenes.length - 1 && (
            <TransitionSeries.Transition
              key={`t-${i}`}
              presentation={TRANSITIONS[i % TRANSITIONS.length]}
              timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
            />
          ),
        ])}
      </TransitionSeries>
    </AbsoluteFill>
  )
}
