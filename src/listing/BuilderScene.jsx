import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors } from '../theme'
import { Backdrop, Brand, Rise, Title, useLook } from '../components/EndCard'
import { DrawnCollage } from './ListingVideo'

// The BannAi builder as it looks at app.bannai.tech/builder (top bar, the chat on the start side, the
// app's preview beside it), drawn, building one app after another: a slide's `builder.apps`
// ([{ name, logo, prompt, reply, pieces }]). Each app gets an equal share of the scene: the owner's
// request rises in, the preview shows "يجري تشغيل تطبيقك…", then the reply and the app's drawn cards
// rise in and hold still. Labels are the builder's own (`builder.labels` overrides them).
const LABELS = {
  ar: { newChat: 'محادثة جديدة', publish: 'نشر', preview: 'المعاينة', testData: 'بيانات التجربة', running: 'يجري تشغيل تطبيقك…', input: 'اطلب من بناي أن يبني أو يعدّل أي شيء…' },
  en: { newChat: 'New chat', publish: 'Publish', preview: 'Preview', testData: 'Test data', running: 'Starting your app…', input: 'Ask BannAi to build or change anything…' },
}

const line = '#e7e1d6'
const ink = '#1f2a24'

const Pill = ({ children, dark }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 20, fontWeight: 500, padding: '6px 16px', borderRadius: 10, whiteSpace: 'nowrap', ...(dark ? { background: colors.brand, color: colors.cream, fontWeight: 700 } : { border: `1px solid ${line}`, background: '#fff', color: '#4b5a50' }) }}>{children}</span>
)

const AppBuild = ({ app, labels, frames, appColor, previewW, previewH }) => {
  const frame = useCurrentFrame()
  // the app is up about a second after the request, so it's on screen while it's being named
  const ready = Math.min(Math.round(frames * 0.28), 24)
  return (
    <AbsoluteFill style={{ display: 'flex', flexDirection: 'column' }}>
      {/* top bar */}
      <div style={{ height: 70, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', borderBottom: `1px solid ${line}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {app.logo ? <Img src={staticFile(app.logo)} style={{ width: 40, height: 40, borderRadius: 10 }} /> : <span style={{ width: 40, height: 40, borderRadius: 10, background: colors.brand }} />}
          <b style={{ fontSize: 24, color: ink }}>{app.name}</b>
          <span style={{ fontSize: 16, color: '#8a968d' }}>▾</span>
          <Pill dark>+ {labels.newChat}</Pill>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Pill>{labels.publish}</Pill>
          <Pill>{labels.preview}</Pill>
          <Pill>{labels.testData}</Pill>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* chat */}
        <div style={{ width: 560, flex: 'none', display: 'flex', flexDirection: 'column', gap: 22, padding: 26, borderInlineEnd: `1px solid ${line}` }}>
          <Rise delay={4} distance={30}>
            <div style={{ background: colors.sand, borderRadius: 18, padding: '16px 22px', fontSize: 24, lineHeight: 1.6, color: ink }}>{app.prompt}</div>
          </Rise>
          {frame >= ready + 16 && (
            <Rise delay={ready + 16} distance={30}>
              <div style={{ fontSize: 23, lineHeight: 1.65, color: ink }}>{app.reply}</div>
            </Rise>
          )}
          <div style={{ marginTop: 'auto', border: `1.5px solid ${line}`, background: '#fff', borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 21, color: '#8a968d' }}>
            <span>{labels.input}</span>
            <span style={{ width: 38, height: 38, borderRadius: '50%', background: colors.brand, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20 }}>↵</span>
          </div>
        </div>
        {/* preview */}
        <div style={{ flex: 1, padding: 22, minWidth: 0 }}>
          <div style={{ width: '100%', height: '100%', background: '#fff', borderRadius: 18, border: `1px solid ${line}`, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
            {/* the loader holds until the app's cards have risen in */}
            {frame < ready + 18 && (
              <div style={{ gridArea: '1/1', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, color: ink }}>
                <span style={{ width: 84, height: 84, borderRadius: 22, background: colors.heroMid, opacity: 0.55 + 0.25 * Math.sin(frame / 4) }} />
                <b style={{ fontSize: 24 }}>{labels.running}</b>
              </div>
            )}
            {frame >= ready && (
              <div style={{ gridArea: '1/1' }}>
                <Sequence from={ready} layout="none">
                  <DrawnCollage list={app.pieces} width={previewW} height={previewH} appColor={app.color || appColor} maxZoom={1.6} />
                </Sequence>
              </div>
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}

export const BuilderScene = ({ slide, frames }) => {
  const look = useLook()
  const { width, height } = useVideoConfig()
  const labels = { ...(LABELS[slide.lang] || LABELS.ar), ...slide.builder.labels }
  const apps = slide.builder.apps
  // Each app starts where it's named: on its dialogue turn (`app.turn`, a little before it so the
  // build is under way as it's spoken) when the take has turn times, else an equal share. The first
  // app always starts at once, so the opening frames are the builder.
  const lead = 12
  const starts = apps.map((app, i) => (i === 0 ? 0 : slide.turnFrames && app.turn != null ? Math.max(0, slide.turnFrames[app.turn] - lead) : Math.floor((frames * i) / apps.length)))
  const winW = width - 160
  const winH = height - 300
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 34 }}>
      <Backdrop />
      <div style={{ position: 'relative', width: winW, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40 }}>
        <Title lines={[slide.headline.join(' ')]} accent={slide.accent} size={64} maxWidth={winW - 300} />
        <Rise delay={0}>
          <Brand props={slide} size={34} />
        </Rise>
      </div>
      <Rise delay={6} distance={60} style={{ position: 'relative' }}>
        <div style={{ position: 'relative', width: winW, height: winH, background: colors.cream, borderRadius: 26, border: `1px solid ${line}`, boxShadow: '0 30px 80px rgba(20,39,28,.22)', overflow: 'hidden', color: ink }}>
          {apps.map((app, i) => (
            <Sequence key={i} from={starts[i]} durationInFrames={(starts[i + 1] ?? frames) - starts[i]} layout="none">
              <AbsoluteFill>
                <AppBuild app={app} labels={labels} frames={(starts[i + 1] ?? frames) - starts[i]} appColor={slide.appColor} previewW={winW - 560 - 44 - 40} previewH={winH - 70 - 44 - 40} />
              </AbsoluteFill>
            </Sequence>
          ))}
        </div>
      </Rise>
    </AbsoluteFill>
  )
}
