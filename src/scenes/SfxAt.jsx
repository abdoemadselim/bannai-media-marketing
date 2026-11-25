import { Audio, Sequence, staticFile } from 'remotion'
import { useCopy } from '../LanguageContext'

export const SfxAt = ({ sfx, from, frames = 30, volume = 0.5 }) => {
  const { hasAudio } = useCopy()
  if (!hasAudio(sfx.file)) return null
  return (
    <Sequence from={Math.round(from)} durationInFrames={Math.round(frames)}>
      <Audio src={staticFile(sfx.file)} volume={volume} />
    </Sequence>
  )
}
