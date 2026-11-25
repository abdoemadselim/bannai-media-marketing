import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion'
import { getAudioDurationInSeconds } from '@remotion/media-utils'
import { LanguageProvider, useCopy } from '../LanguageContext'
import { Fonts } from '../theme'
import { filmCopy, FILM_SFX } from './copy.mjs'
import { AskBar } from './scenes/AskBar'
import { Feature } from './scenes/Features'
import { Intro } from './scenes/Intro'
import { Outro } from './scenes/Outro'
import { clamp, Background, SceneShell } from './ui'

const INTRO = 205
const ASK = 82
const FEATURE = 92
const OUTRO = 175
const FEATURE_COUNT = 5

const SCENES = [
  { key: 'intro', frames: INTRO, render: () => <Intro /> },
  { key: 'ask', frames: ASK, render: () => <AskBar /> },
  ...Array.from({ length: FEATURE_COUNT }, (_, i) => ({ key: `feature-${i}`, frames: FEATURE, render: () => <Feature index={i} /> })),
  { key: 'outro', frames: OUTRO, render: () => <Outro />, noExit: true },
]
const starts = SCENES.map((_, i) => SCENES.slice(0, i).reduce((sum, s) => sum + s.frames, 0))
export const FILM_TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.frames, 0)
const OUTRO_START = starts[starts.length - 1]
const FEATURES_START = starts[2]

export const calculateFilmMetadata = async ({ props }) => {
  const entries = await Promise.all(
    Object.values(FILM_SFX).map(async ({ file }) => {
      try {
        await getAudioDurationInSeconds(staticFile(file))
        return [file, true]
      } catch {
        return [file, false]
      }
    }),
  )
  return { durationInFrames: FILM_TOTAL_FRAMES, props: { ...props, available: Object.fromEntries(entries) } }
}

const Film = () => {
  const frame = useCurrentFrame()
  const { dir, hasAudio } = useCopy()
  const topArc = interpolate(frame, [0, 25, INTRO - 20, INTRO + 10], [0, 1, 1, 0], clamp)
  const bottomArc = interpolate(frame, [OUTRO_START - 10, OUTRO_START + 40], [0, 1], clamp)
  const grid = interpolate(frame, [FEATURES_START - 10, FEATURES_START + 10, OUTRO_START - 10, OUTRO_START + 10], [0, 1, 1, 0], clamp)

  return (
    <AbsoluteFill>
      <Background topArc={topArc} bottomArc={bottomArc} grid={grid} />
      {hasAudio(FILM_SFX.whoosh.file) &&
        starts.slice(1).map((from) => (
          <Sequence key={from} from={from - 10} durationInFrames={24}>
            <Audio src={staticFile(FILM_SFX.whoosh.file)} volume={0.4} />
          </Sequence>
        ))}
      {SCENES.map((scene, i) => (
        <Sequence key={scene.key} from={starts[i]} durationInFrames={scene.frames}>
          <SceneShell duration={scene.noExit ? scene.frames + 100 : scene.frames} dir={dir}>
            {scene.render()}
          </SceneShell>
        </Sequence>
      ))}
    </AbsoluteFill>
  )
}

export const FilmAd = ({ lang, available }) => (
  <LanguageProvider value={{ lang, available, copy: filmCopy }}>
    <Fonts />
    <Film />
  </LanguageProvider>
)
