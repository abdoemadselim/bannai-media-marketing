import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors } from '../theme'
import { Backdrop, Brand, Rise, Title } from '../components/EndCard'

// The opening hook (a slide's `hook`): an app that lacks one thing, "waiting for the developer", then
// the owner types it and it appears. Everything is on screen from the first frame; the request starts
// on the second dialogue turn.
const line = '#e7e1d6'
const ink = '#1f2a24'
const red = '#c2412d'
const green = '#047857'
const card = { background: '#fff', borderRadius: 22, border: `1px solid ${line}`, padding: '26px 30px' }

export const HookScene = ({ slide, frames }) => {
  const frame = useCurrentFrame()
  const { width } = useVideoConfig()
  const h = slide.hook
  const asked = slide.turnFrames?.[1] != null ? slide.turnFrames[1] - 4 : Math.round(frames * 0.35)
  const typed = h.request.slice(0, Math.max(0, Math.floor((frame - asked) * 1.4)))
  const done = asked + Math.ceil(h.request.length / 1.4) + 10
  const added = frame >= done
  const max = Math.max(...h.rows.map((r) => r.amount))
  // a short shake as the wait is named
  const shake = !added && frame > 24 && frame < 44 ? Math.sin(frame * 2.2) * 7 : 0
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 30 }}>
      <Backdrop />
      <div style={{ position: 'relative', width: width - 160, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40 }}>
        {frame < asked ? (
          <Title key="q" lines={[slide.headline.join(' ')]} accent={slide.accent} size={92} maxWidth={width - 460} />
        ) : (
          <Title key="a" lines={[h.answer]} accent={h.answerAccent} size={92} maxWidth={width - 460} />
        )}
        <Brand props={slide} size={34} />
      </div>
      <div style={{ position: 'relative', width: width - 160, height: 720, display: 'flex', flexDirection: 'column', gap: 22, background: colors.cream, borderRadius: 28, border: `1px solid ${line}`, boxShadow: '0 30px 80px rgba(20,39,28,.22)', padding: 30, boxSizing: 'border-box', color: ink }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Img src={staticFile(h.app.logo)} style={{ width: 56, height: 56, borderRadius: 14 }} />
          <b style={{ fontSize: 34 }}>{h.app.name}</b>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: 22, minHeight: 0 }}>
          <div style={{ width: 520, display: 'flex', flexDirection: 'column', gap: 22 }}>
            {h.stats.map((s) => (
              <div key={s.label} style={{ ...card, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8 }}>
                <span style={{ fontSize: 28, color: '#6b776f' }}>{s.label}</span>
                <b style={{ fontSize: 54 }}>{s.value}</b>
              </div>
            ))}
          </div>
          {added ? (
            <Sequence from={done} layout="none">
              <Rise delay={0} distance={40} style={{ flex: 1, display: 'flex' }}>
                <div style={{ ...card, flex: 1, border: `4px solid ${green}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <b style={{ fontSize: 40 }}>{h.title}</b>
                    <span style={{ background: green, color: '#fff', fontSize: 28, fontWeight: 700, padding: '8px 24px', borderRadius: 999 }}>✓ {h.added}</span>
                  </div>
                  {h.rows.map((r) => (
                    <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 30 }}>
                      <span style={{ width: 190 }}>{r.label}</span>
                      <span style={{ flex: 1 }}>
                        <span style={{ display: 'block', height: 34, width: `${(r.amount / max) * 100}%`, borderRadius: 10, background: `linear-gradient(90deg, ${colors.brand}, #4b8a62)` }} />
                      </span>
                      <b style={{ width: 220 }}>{r.value}</b>
                    </div>
                  ))}
                </div>
              </Rise>
            </Sequence>
          ) : (
            <div style={{ flex: 1, borderRadius: 22, border: `5px dashed ${red}`, background: '#fdf0ec', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28, transform: `translateX(${shake}px)` }}>
              <b style={{ fontSize: 130, lineHeight: 1, color: red }}>؟</b>
              <b style={{ fontSize: 46 }}>{h.title}</b>
              <span style={{ background: red, color: '#fff', fontSize: 34, fontWeight: 700, padding: '12px 34px', borderRadius: 999 }}>{h.waiting}</span>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, background: '#fff', borderRadius: 20, padding: '20px 28px', border: `3px solid ${frame >= asked ? colors.copper : line}`, fontSize: 34 }}>
          <span style={{ color: typed ? ink : '#8a968d' }}>{typed || h.placeholder}{typed && typed.length < h.request.length ? '|' : ''}</span>
          <span style={{ flex: 'none', width: 52, height: 52, borderRadius: '50%', background: colors.brand, color: '#fff', display: 'grid', placeItems: 'center' }}>↵</span>
        </div>
      </div>
    </AbsoluteFill>
  )
}
