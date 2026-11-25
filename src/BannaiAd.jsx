import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from 'remotion'
import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { slide } from '@remotion/transitions/slide'
import { getAudioDurationInSeconds } from '@remotion/media-utils'
import { ProblemScene } from './scenes/ProblemScene'
import { DescribeScene } from './scenes/DescribeScene'
import { BuildScene } from './scenes/BuildScene'
import { ResultScene } from './scenes/ResultScene'
import { EndCardScene } from './scenes/EndCardScene'
import { LanguageProvider } from './LanguageContext'
import { MUSIC_FILE, SCENE_KEYS, SFX, voiceoverFile } from './copy.mjs'
import { Fonts, FPS } from './theme'

const SCENES = {
  problem: { component: ProblemScene, minFrames: 130 },
  describe: { component: DescribeScene, minFrames: 150 },
  build: { component: BuildScene, minFrames: 130 },
  result: { component: ResultScene, minFrames: 165 },
  endCard: { component: EndCardScene, minFrames: 115 },
}
const TRANSITION_FRAMES = 12
const TRANSITIONS = [slide({ direction: 'from-bottom' }), fade(), slide({ direction: 'from-bottom' }), fade()]
const VOICEOVER_DELAY = 12
const VOICEOVER_TAIL = 18
const MUSIC_VOLUME = 0.2
const MUSIC_FADE_OUT = 30

const totalFrames = (sceneFrames) =>
  sceneFrames.reduce((sum, frames) => sum + frames, 0) - TRANSITION_FRAMES * (sceneFrames.length - 1)

const transitionStarts = (sceneFrames) =>
  sceneFrames.slice(0, -1).map((_, i) => {
    const before = sceneFrames.slice(0, i + 1).reduce((sum, frames) => sum + frames, 0)
    return before - TRANSITION_FRAMES * (i + 1)
  })

const durationOf = async (file) => {
  try {
    return await getAudioDurationInSeconds(staticFile(file))
  } catch {
    return null
  }
}

export const calculateMetadata = async ({ props }) => {
  const files = [MUSIC_FILE, ...Object.values(SFX).map((sfx) => sfx.file)]
  const voiceovers = SCENE_KEYS.map((key) => voiceoverFile(props.lang, key))
  const durations = Object.fromEntries(
    await Promise.all([...files, ...voiceovers].map(async (file) => [file, await durationOf(file)])),
  )
  const sceneFrames = SCENE_KEYS.map((key, i) => {
    const voiceover = durations[voiceovers[i]]
    const needed = voiceover ? VOICEOVER_DELAY + Math.ceil(voiceover * FPS) + VOICEOVER_TAIL : 0
    return Math.max(SCENES[key].minFrames, needed)
  })
  const available = Object.fromEntries(Object.entries(durations).map(([file, seconds]) => [file, seconds !== null]))

  return { durationInFrames: totalFrames(sceneFrames), props: { ...props, sceneFrames, available } }
}

export const BannaiAd = ({ lang, sceneFrames, available }) => {
  const total = totalFrames(sceneFrames)

  return (
    <LanguageProvider value={{ lang, available }}>
      <AbsoluteFill>
        <Fonts />
        {available[MUSIC_FILE] && (
          <Audio
            src={staticFile(MUSIC_FILE)}
            volume={(frame) =>
              interpolate(frame, [0, 10, total - MUSIC_FADE_OUT, total], [0, MUSIC_VOLUME, MUSIC_VOLUME, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            }
          />
        )}
        {available[SFX.whoosh.file] &&
          transitionStarts(sceneFrames).map((from) => (
            <Sequence key={from} from={from} durationInFrames={TRANSITION_FRAMES * 2}>
              <Audio src={staticFile(SFX.whoosh.file)} volume={0.5} />
            </Sequence>
          ))}
        <TransitionSeries>
          {SCENE_KEYS.flatMap((key, i) => {
            const Scene = SCENES[key].component
            const voiceover = voiceoverFile(lang, key)
            return [
              <TransitionSeries.Sequence key={`scene-${key}`} durationInFrames={sceneFrames[i]}>
                <Scene />
                {available[voiceover] && (
                  <Sequence from={VOICEOVER_DELAY}>
                    <Audio src={staticFile(voiceover)} />
                  </Sequence>
                )}
              </TransitionSeries.Sequence>,
              i < SCENE_KEYS.length - 1 && (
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
}
