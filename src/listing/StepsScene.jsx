import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors } from '../theme'
import { Backdrop, Brand, Rise, Title } from '../components/EndCard'
import { C as M, Grid, Ring as MRing } from './MarketplaceScene'

// "How to start": a slide's `steps` ([{ title, turn, screen }]) as one browser window that changes to
// each step's screen, drawn after the real page (`screen.kind`: "site" = bannai.tech's hero, "signup" =
// app.bannai.tech/signup, "email" = the welcome email, "prompt" = the app's home, "builder" = the builder, "market" = the dashboard's
// «المتجر» from MarketplaceScene, its menu item ringed, with the listing's `tutorialShared` wording), with a numbered step
// bar above it. Each step starts on the dialogue turn that names it (`turn`, when the take has turn
// times), else an equal share. The thing to press on each screen gets a copper ring.
// References: public/apps/bannai/site-hero.png, signup.png, home-prompt.png, and the email in
// ../bannai/worker/emails (welcome.tsx, _components/link-email.tsx).
const C = { green: '#1e3a2a', hero1: '#4b8a62', hero2: '#1f3d2c', amber: '#f3b55f', sand: '#f3ecdf', cream: '#fbf7f0', ink: '#223229', muted: '#5b6b5e', line: '#e6dccb' }

const Ring = ({ children, on, radius = 14 }) => (
  <span style={{ display: 'inline-flex', alignSelf: 'flex-start', borderRadius: radius + 8, padding: 6, boxShadow: on ? `0 0 0 5px ${colors.copper}` : 'none' }}>{children}</span>
)

const Site = ({ s, ring }) => (
  <div style={{ width: '100%', height: '100%', background: `linear-gradient(160deg, ${C.hero1}, ${C.hero2})`, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '22px 40px' }}>
    <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Img src={staticFile(s.logo)} style={{ height: 64 }} />
      <div style={{ display: 'flex', gap: 6, padding: 6, borderRadius: 18, border: '1px solid rgba(255,255,255,.25)', background: 'rgba(255,255,255,.08)', fontSize: 21 }}>
        {s.nav.map((n, i) => (
          <span key={n} style={{ padding: '8px 18px', borderRadius: 13, ...(i === 0 ? { background: C.cream, color: C.ink, fontWeight: 700 } : {}) }}>{n}</span>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 21 }}>
        <span>English</span>
        <span style={{ padding: '9px 20px', borderRadius: 13, border: '1.5px solid rgba(255,255,255,.4)' }}>{s.login}</span>
        <Ring on={ring}>
          <span style={{ padding: '10px 22px', borderRadius: 13, background: C.amber, color: C.ink, fontWeight: 700 }}>{s.button}</span>
        </Ring>
      </div>
    </div>
    <b style={{ marginTop: 56, fontSize: 64, lineHeight: 1.3, textAlign: 'center', textWrap: 'balance' }}>
      {s.titleStart}
      <span style={{ color: C.amber }}>{s.titleAccent}</span>
      {s.titleEnd}
    </b>
    <span style={{ marginTop: 18, fontSize: 25, lineHeight: 1.7, opacity: 0.85, textAlign: 'center', maxWidth: 1000, textWrap: 'balance' }}>{s.sub}</span>
    <div style={{ marginTop: 34, width: 1000, background: '#f5f6f5', borderRadius: 26, padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 20, color: C.muted, fontSize: 23 }}>
      <span>{s.placeholder}</span>
      <span style={{ alignSelf: 'flex-end', padding: '12px 24px', borderRadius: 14, background: C.green, color: '#fff', fontWeight: 700 }}>{s.create}</span>
    </div>
  </div>
)

const Signup = ({ s, ring }) => (
  <div style={{ width: '100%', height: '100%', display: 'flex' }}>
    <div style={{ flex: 1, background: C.cream, color: C.ink, display: 'flex', flexDirection: 'column', padding: '34px 70px' }}>
      <Img src={staticFile(s.logo)} style={{ height: 70, alignSelf: 'flex-start' }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22 }}>
        <b style={{ fontSize: 52, color: C.green }}>{s.title}</b>
        <span style={{ fontSize: 24, color: C.muted }}>{s.sub}</span>
        <Ring on={ring} radius={22}>
          <span style={{ width: 660, padding: '22px 0', borderRadius: 22, background: C.green, color: '#fff', fontSize: 28, fontWeight: 700, textAlign: 'center' }}>{s.button}</span>
        </Ring>
        <span style={{ fontSize: 22, color: C.muted }}>{s.note}</span>
        <span style={{ fontSize: 22, color: C.muted, textAlign: 'center' }}>
          {s.haveAccount} <b style={{ color: C.ink }}>{s.login}</b>
        </span>
      </div>
    </div>
    <div style={{ flex: 1, background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, padding: 60, textAlign: 'center' }}>
      <b style={{ fontSize: 50, lineHeight: 1.35 }}>{s.panelTitle}</b>
      <span style={{ fontSize: 24, lineHeight: 1.7, opacity: 0.8 }}>{s.panelSub}</span>
    </div>
  </div>
)

const Email = ({ s, ring }) => (
  <div style={{ width: '100%', height: '100%', background: C.sand, color: C.ink, display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 34px', background: '#fff', borderBottom: `1px solid ${C.line}` }}>
      <Img src={staticFile(s.icon)} style={{ width: 52, height: 52, borderRadius: 12, background: C.cream }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <b style={{ fontSize: 24 }}>{s.subject}</b>
        <span style={{ fontSize: 19, color: C.muted }}>{s.from}</span>
      </div>
    </div>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <Img src={staticFile(s.logo)} style={{ height: 96 }} />
      <div style={{ width: 820, background: '#fff', border: `1px solid ${C.line}`, borderRadius: 22, padding: 40, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <b style={{ fontSize: 34, color: C.green }}>{s.heading}</b>
        <span style={{ fontSize: 22, lineHeight: 1.8 }}>{s.intro}</span>
        <Ring on={ring}>
          <span style={{ padding: '15px 34px', borderRadius: 12, background: C.green, color: C.cream, fontSize: 24, fontWeight: 700 }}>{s.button}</span>
        </Ring>
      </div>
    </div>
  </div>
)

const Prompt = ({ s, ring }) => {
  const frame = useCurrentFrame()
  const typed = s.value.slice(0, Math.max(0, Math.floor((frame - 10) / 1.6)))
  return (
    <div style={{ width: '100%', height: '100%', background: `linear-gradient(170deg, ${C.hero2}, #183022)`, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <span style={{ fontSize: 19, padding: '7px 18px', borderRadius: 999, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(255,255,255,.08)' }}>✦ {s.badge}</span>
      <b style={{ fontSize: 62 }}>{s.title}</b>
      <span style={{ fontSize: 25, opacity: 0.8 }}>{s.sub}</span>
      <div style={{ marginTop: 14, width: 1150, background: '#fff', borderRadius: 24, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 26, color: C.ink }}>
        <span style={{ fontSize: 27, minHeight: 40, color: typed ? C.ink : C.muted }}>{typed || s.placeholder}{typed && typed.length < s.value.length ? '|' : ''}</span>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 19, color: C.muted }}>{s.hint}</span>
          <Ring on={ring && typed.length >= s.value.length} radius={30}>
            <span style={{ width: 54, height: 54, borderRadius: '50%', background: C.green, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 28 }}>↑</span>
          </Ring>
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 1150 }}>
        {s.suggestions.map((t) => (
          <span key={t} style={{ fontSize: 20, padding: '9px 18px', borderRadius: 999, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(255,255,255,.06)' }}>{t}</span>
        ))}
      </div>
    </div>
  )
}

// The builder at app.bannai.tech/builder (as in BuilderScene, from the real نماء builder): the idea types
// into the chat box, is sent as the owner's bubble, then the builder's reply and its first question
// card (from builder-questions.png) rise in. The preview shows the builder's empty state.
const Builder = ({ s }) => {
  const frame = useCurrentFrame()
  const typeEnd = 10 + Math.ceil(s.value.length * 1.3)
  const sent = frame >= typeEnd + 8
  const typed = sent ? '' : s.value.slice(0, Math.max(0, Math.floor((frame - 10) / 1.3)))
  const pill = { display: 'inline-flex', alignItems: 'center', fontSize: 19, padding: '6px 15px', borderRadius: 10, border: `1px solid ${C.line}`, background: '#fff', color: C.muted, whiteSpace: 'nowrap' }
  return (
    <div style={{ width: '100%', height: '100%', background: C.cream, color: C.ink, display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 66, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Img src={staticFile(s.logo)} style={{ width: 40, height: 40, borderRadius: 10, background: '#fff' }} />
          <b style={{ fontSize: 23 }}>{s.name}</b>
          <span style={{ ...pill, background: C.green, color: C.cream, fontWeight: 700, border: 'none' }}>+ {s.newChat}</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {s.actions.map((a) => <span key={a} style={pill}>{a}</span>)}
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <div style={{ width: 640, flex: 'none', display: 'flex', flexDirection: 'column', gap: 18, padding: 24, borderInlineEnd: `1px solid ${C.line}` }}>
          {sent && (
            <Rise delay={typeEnd + 8} distance={24}>
              <div style={{ background: C.sand, borderRadius: 16, padding: '14px 20px', fontSize: 22, lineHeight: 1.6 }}>{s.value}</div>
            </Rise>
          )}
          {frame >= typeEnd + 30 && (
            <Rise delay={typeEnd + 30} distance={24}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <span style={{ fontSize: 21, lineHeight: 1.6 }}>{s.reply}</span>
                <div style={{ background: '#fff', border: `1px solid ${C.line}`, borderRadius: 16, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <span style={{ fontSize: 16, color: C.muted }}>{s.question.step}</span>
                  <b style={{ fontSize: 21 }}>{s.question.text}</b>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {s.question.options.map((o) => <span key={o} style={{ fontSize: 17, padding: '6px 14px', borderRadius: 999, border: `1px solid ${C.line}`, background: C.cream }}>{o}</span>)}
                  </div>
                </div>
              </div>
            </Rise>
          )}
          <div style={{ marginTop: 'auto', border: `1.5px solid ${typed ? C.green : C.line}`, background: '#fff', borderRadius: 16, padding: '15px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 21 }}>
            <span style={{ color: typed ? C.ink : C.muted, lineHeight: 1.5 }}>{typed ? `${typed}${typed.length < s.value.length ? '|' : ''}` : s.placeholder}</span>
            <Ring on={!!typed && typed.length >= s.value.length} radius={24}>
              <span style={{ flex: 'none', width: 40, height: 40, borderRadius: '50%', background: C.green, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20 }}>↵</span>
            </Ring>
          </div>
        </div>
        <div style={{ flex: 1, padding: 22, minWidth: 0 }}>
          <div style={{ width: '100%', height: '100%', background: '#fff', borderRadius: 18, border: `1px solid ${C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
            <span style={{ width: 84, height: 84, borderRadius: 22, background: colors.heroMid, opacity: 0.6 }} />
            <b style={{ fontSize: 26 }}>{s.empty}</b>
          </div>
        </div>
      </div>
    </div>
  )
}

// The dashboard's «المتجر» (app.bannai.tech/apps), as MarketplaceScene draws it: the side menu with
// «المتجر» ringed, then the ready solutions' cards.
const Market = ({ t, ring }) => (
  <div style={{ width: '100%', height: '100%', display: 'flex', background: M.page, color: M.ink, zoom: 1.12 }}>
    <div style={{ width: 210, flex: 'none', background: M.cream, borderInlineEnd: `1px solid ${M.line}`, padding: '18px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Img src={staticFile('apps/bannai/logo.svg')} style={{ height: 44, alignSelf: 'flex-start', marginBottom: 14 }} />
      {t.menu.map((m, i) => (
        <MRing key={m} on={ring && i === 1} r={10} style={{ display: 'flex' }}>
          <span style={{ flex: 1, fontSize: 17, padding: '9px 12px', borderRadius: 10, ...(i === 1 ? { background: '#fff', fontWeight: 700, boxShadow: '0 1px 4px rgba(0,0,0,.08)' } : { color: M.muted }) }}>{m}</span>
        </MRing>
      ))}
    </div>
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 56, flex: 'none', display: 'flex', alignItems: 'center', padding: '0 20px', borderBottom: `1px solid ${M.line}`, background: M.cream }}>
        <span style={{ fontSize: 15, color: M.muted }}>▢ {t.storeName} ▾</span>
      </div>
      <Grid t={t} show enabledApp={-1} ringCard={-1} />
    </div>
  </div>
)

// BannAi's page on the Salla App Store (apps.salla.sa), dark like the live page.
const Salla = ({ s, ring }) => (
  <div style={{ width: '100%', height: '100%', background: '#1d1e20', color: '#fff', display: 'flex', flexDirection: 'column' }}>
    <div style={{ height: 86, flex: 'none', display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', background: '#292b2d' }}>
      <b style={{ fontSize: 26, color: '#baf3e6' }}>{s.store}</b>
      <span style={{ fontSize: 20, color: '#baf3e6' }}>{s.categories}</span>
      <span style={{ flex: 1, maxWidth: 640, padding: '12px 22px', borderRadius: 12, border: '1px solid #55585b', fontSize: 19, color: '#c4c6c8' }}>{s.search}</span>
    </div>
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60, padding: 60 }}>
      <Img src={staticFile(s.logo)} style={{ width: 220, height: 220, borderRadius: 36, background: '#fff' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 800 }}>
        <b style={{ fontSize: 56 }}>{s.name}</b>
        <span style={{ fontSize: 28, lineHeight: 1.6, color: '#d6d8da' }}>{s.sub}</span>
        <span style={{ fontSize: 23, color: '#baf3e6' }}>{s.trial}</span>
        <Ring on={ring}>
          <span style={{ width: 420, padding: '18px 0', borderRadius: 14, background: '#baf3e6', color: '#0b4a53', fontSize: 28, fontWeight: 700, textAlign: 'center' }}>{s.button}</span>
        </Ring>
      </div>
    </div>
  </div>
)

const SCREENS = { salla: Salla, site: Site, signup: Signup, email: Email, prompt: Prompt, builder: Builder, market: Market }

const Screen = ({ s, shared }) => {
  const frame = useCurrentFrame()
  const Draw = SCREENS[s.kind]
  return <Draw s={s} t={shared} ring={frame > 20} />
}

export const StepsScene = ({ slide, frames }) => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const steps = slide.steps
  const lead = 6
  const starts = steps.map((step, i) => (i === 0 ? 0 : slide.turnFrames && step.turn != null ? Math.max(0, slide.turnFrames[step.turn] - lead) : Math.floor((frames * i) / steps.length)))
  const current = starts.reduce((c, at, i) => (frame >= at ? i : c), 0)
  const winW = width - 160
  const winH = height - 330
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 26 }}>
      <Backdrop />
      <div style={{ position: 'relative', width: winW, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40 }}>
        <Title lines={[slide.headline.join(' ')]} accent={slide.accent} size={60} maxWidth={winW - 300} />
        <Rise delay={0}>
          <Brand props={slide} size={34} />
        </Rise>
      </div>
      <div style={{ position: 'relative', width: winW, display: 'flex', gap: 14 }}>
        {steps.map((step, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderRadius: 16, background: i === current ? C.green : 'rgba(255,255,255,.7)', color: i === current ? '#fff' : i < current ? C.ink : C.muted, border: `1px solid ${C.line}` }}>
            <span style={{ flex: 'none', width: 38, height: 38, borderRadius: '50%', background: i <= current ? colors.copper : C.line, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 21, fontWeight: 800 }}>{i < current ? '✓' : i + 1}</span>
            <b style={{ fontSize: 22, lineHeight: 1.3 }}>{step.title}</b>
          </div>
        ))}
      </div>
      <Rise delay={4} distance={60} style={{ position: 'relative' }}>
        <div style={{ width: winW, height: winH, borderRadius: 24, overflow: 'hidden', border: `1px solid ${C.line}`, boxShadow: '0 30px 80px rgba(20,39,28,.22)', background: '#fff', display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: 48, flex: 'none', display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', background: '#efe9de', borderBottom: `1px solid ${C.line}` }}>
            <span style={{ display: 'flex', gap: 8 }}>
              {['#e86a5c', '#e9b949', '#6cbf6a'].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c }} />)}
            </span>
            <span style={{ flex: 1, maxWidth: 560, margin: '0 auto', background: '#fff', borderRadius: 9, padding: '5px 14px', fontSize: 18, color: C.muted, direction: 'ltr', textAlign: 'center' }}>{steps[current].url}</span>
          </div>
          <div style={{ flex: 1, position: 'relative', direction: 'rtl' }}>
            {steps.map((step, i) => (
              <Sequence key={i} from={starts[i]} durationInFrames={(starts[i + 1] ?? frames) - starts[i]} layout="none">
                <Rise delay={0} distance={24} style={{ position: 'absolute', inset: 0 }}>
                  <Screen s={step.screen} shared={slide.tutorialShared} />
                </Rise>
              </Sequence>
            ))}
          </div>
        </div>
      </Rise>
    </AbsoluteFill>
  )
}
