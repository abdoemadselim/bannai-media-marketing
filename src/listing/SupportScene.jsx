import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors } from '../theme'
import { Backdrop, Brand, Rise, Title } from '../components/EndCard'

// BannAi's in-app support chat («دعم بناي», ../bannai/src/features/support), drawn: a slide's `support`
// ({ title, team, teamInitial, messages: [{ me, text, turn }], actions: [{ text, turn }], placeholder })
// as the chat window over a faded dashboard. Each message rises in on the dialogue turn that names it
// (`turn`, when the take has turn times); an action with a `turn` gets a copper ring from then on.
const C = { green: '#1e3a2a', sand: '#f3ecdf', cream: '#fbf7f0', ink: '#223229', muted: '#5b6b5e', line: '#e6dccb' }

export const SupportScene = ({ slide, frames }) => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const s = slide.support
  const at = (turn, i) => (slide.turnFrames && turn != null ? Math.max(6, slide.turnFrames[turn] - 6) : 10 + Math.floor((frames * 0.5 * i) / s.messages.length))
  const winW = width - 160
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 34 }}>
      <Backdrop />
      <div style={{ position: 'relative', width: winW, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40 }}>
        <Title lines={[slide.headline.join(' ')]} accent={slide.accent} size={64} maxWidth={winW - 300} />
        <Rise delay={0}>
          <Brand props={slide} size={34} />
        </Rise>
      </div>
      <Rise delay={4} distance={60} style={{ position: 'relative' }}>
        <div style={{ width: 1000, height: height - 300, background: '#fff', borderRadius: 26, border: `1px solid ${C.line}`, boxShadow: '0 30px 80px rgba(20,39,28,.22)', overflow: 'hidden', display: 'flex', flexDirection: 'column', color: C.ink }}>
          <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 14, padding: '18px 26px', background: C.green, color: C.cream }}>
            <Img src={staticFile(s.logo)} style={{ width: 46, height: 46, borderRadius: 12, background: C.cream, padding: 4 }} />
            <b style={{ fontSize: 28 }}>{s.title}</b>
          </div>
          <div style={{ flex: 1, background: C.cream, padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {s.messages.map((m, i) => {
              const from = at(m.turn, i)
              if (frame < from) return null
              return (
                <Rise key={i} delay={from} distance={24} style={{ alignSelf: m.me ? 'flex-start' : 'flex-end', maxWidth: 720 }}>
                  {m.me ? (
                    <div style={{ background: C.green, color: '#fff', borderRadius: 20, padding: '16px 22px', fontSize: 25, lineHeight: 1.6 }}>{m.text}</div>
                  ) : (
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <span style={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', background: colors.copper, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 800 }}>{s.teamInitial}</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span style={{ fontSize: 18, color: C.muted }}>{s.team}</span>
                        <div style={{ background: '#fff', border: `1px solid ${C.line}`, borderRadius: 20, padding: '16px 22px', fontSize: 25, lineHeight: 1.6 }}>{m.text}</div>
                      </div>
                    </div>
                  )}
                </Rise>
              )
            })}
          </div>
          <div style={{ flex: 'none', padding: '16px 26px 22px', borderTop: `1px solid ${C.line}`, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              {s.actions.map((a) => {
                const on = a.turn != null && slide.turnFrames && frame >= slide.turnFrames[a.turn]
                return (
                  <span key={a.text} style={{ fontSize: 20, padding: '9px 18px', borderRadius: 999, border: `1.5px solid ${on ? colors.copper : C.line}`, boxShadow: on ? `0 0 0 4px ${colors.copper}55` : 'none', background: on ? '#fff7ec' : '#fff', fontWeight: on ? 700 : 500 }}>{a.text}</span>
                )
              })}
            </div>
            <div style={{ border: `1.5px solid ${C.line}`, borderRadius: 16, padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 21, color: C.muted }}>
              <span>{s.placeholder}</span>
              <span style={{ width: 40, height: 40, borderRadius: '50%', background: C.green, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20 }}>↑</span>
            </div>
          </div>
        </div>
      </Rise>
    </AbsoluteFill>
  )
}
