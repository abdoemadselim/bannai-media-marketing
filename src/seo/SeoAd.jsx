import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion'
import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { slide } from '@remotion/transitions/slide'
import { getAudioDurationInSeconds } from '@remotion/media-utils'
import { LanguageProvider } from '../LanguageContext'
import { Fonts } from '../theme'
import { seoCopy, SEO_SCENE_KEYS, SEO_SFX } from './copy.mjs'
import { HookScene } from './scenes/HookScene'
import { DescribeScene } from '../scenes/DescribeScene'
import { BuildScene } from './scenes/BuildScene'
import { HealthScene } from './scenes/HealthScene'
import { OptimizeScene } from './scenes/OptimizeScene'
import { EndCardScene } from '../scenes/EndCardScene'

const SCENES = {
  hook: { component: HookScene, frames: 140 },
  describe: { component: DescribeScene, frames: 165 },
  build: { component: BuildScene, frames: 160 },
  health: { component: HealthScene, frames: 150 },
  optimize: { component: OptimizeScene, frames: 230 },
  endCard: { component: EndCardScene, frames: 110 },
}
const TRANSITION_FRAMES = 12
const TRANSITIONS = [
  slide({ direction: 'from-bottom' }),
  fade(),
  slide({ direction: 'from-bottom' }),
  slide({ direction: 'from-right' }),
  fade(),
]

const sceneFrames = SEO_SCENE_KEYS.map((key) => SCENES[key].frames)
export const SEO_TOTAL_FRAMES =
  sceneFrames.reduce((sum, frames) => sum + frames, 0) - TRANSITION_FRAMES * (sceneFrames.length - 1)

const transitionStarts = sceneFrames.slice(0, -1).map((_, i) => {
  const before = sceneFrames.slice(0, i + 1).reduce((sum, frames) => sum + frames, 0)
  return before - TRANSITION_FRAMES * (i + 1)
})

export const calculateSeoMetadata = async ({ props }) => {
  const entries = await Promise.all(
    Object.values(SEO_SFX).map(async ({ file }) => {
      try {
        await getAudioDurationInSeconds(staticFile(file))
        return [file, true]
      } catch {
        return [file, false]
      }
    }),
  )
  return { durationInFrames: SEO_TOTAL_FRAMES, props: { ...props, available: Object.fromEntries(entries) } }
}

export const SeoAd = ({ lang, available }) => (
  <LanguageProvider value={{ lang, available, copy: seoCopy }}>
    <AbsoluteFill>
      <Fonts />
      {available[SEO_SFX.whoosh.file] &&
        transitionStarts.map((from) => (
          <Sequence key={from} from={from} durationInFrames={TRANSITION_FRAMES * 2}>
            <Audio src={staticFile(SEO_SFX.whoosh.file)} volume={0.5} />
          </Sequence>
        ))}
      <TransitionSeries>
        {SEO_SCENE_KEYS.flatMap((key, i) => {
          const Scene = SCENES[key].component
          return [
            <TransitionSeries.Sequence key={`scene-${key}`} durationInFrames={sceneFrames[i]}>
              <Scene />
            </TransitionSeries.Sequence>,
            i < SEO_SCENE_KEYS.length - 1 && (
              <TransitionSeries.Transition
                key={`transition-${key}`}
                presentation={TRANSITIONS[i]}
                timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
              />
            ),
          ]
        })}
      </TransitionSeries>
    </AbsoluteFill>
  </LanguageProvider>
)
