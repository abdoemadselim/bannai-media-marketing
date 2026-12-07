import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors } from '../theme'
import { Backdrop, Brand, Rise, Title } from '../components/EndCard'

// A step of a builder tutorial (a slide's `tutorial`: { step, of, kind, ... }), drawn after the real
// builder at app.bannai.tech/builder (public/apps/reviews-tutorial/captures): the dashboard's side menu,
// the builder's top bar, the chat on the start side and the preview beside it (stacked in a reel).
// `kind` picks what the chat and the preview show:
//   newChat   the «محادثة جديدة» dialog: «تطبيق» picked, the name typed, «ابدأ المحادثة»
//   prompt    the welcome, then the request typing into the box and sent
//   questions the question cards, one after another, the chosen answers highlighted
//   plan      «الخطوات» ticking one by one, then «أتأكد أن كل شيء يعمل كما يجب», the app appearing
//   preview   the finished app's pages (`pages`), switching on the dialogue's turns
//   publish   «نشر» ringed, then the product page in the store with the reviews section
// Things change on the dialogue turns (`at: [turn, ...]`, from the take's turn times) or, without them,
// at even shares of the scene. Wording is the builder's own; rows are demo data.
const C = { green: '#1e3a2a', sand: '#f3ecdf', cream: '#fbf7f0', ink: '#223229', muted: '#6b776f', line: '#e6dccb', amber: '#f3b55f' }
const line = `1px solid ${C.line}`

const useBeats = (slide, frames, count) => {
  const at = slide.tutorial.at || []
  return Array.from({ length: count }, (_, i) => {
    if (i === 0) return 0
    if (slide.turnFrames && at[i] != null) return Math.max(0, slide.turnFrames[at[i]] - 6)
    return Math.round((frames * 0.85 * i) / count)
  })
}
const beatOf = (beats, frame) => beats.reduce((b, at, i) => (frame >= at ? i : b), 0)

const Ring = ({ on, children, r = 14, style }) => (
  <span style={{ display: 'inline-flex', alignSelf: 'flex-start', borderRadius: r + 6, padding: 4, boxShadow: on ? `0 0 0 4px ${colors.copper}` : 'none', ...style }}>{children}</span>
)
const Pill = ({ children, dark, ring }) => (
  <Ring on={ring} r={10}>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 18, padding: '6px 14px', borderRadius: 10, whiteSpace: 'nowrap', ...(dark ? { background: C.green, color: C.cream, fontWeight: 700 } : { border: line, background: '#fff', color: C.muted }) }}>{children}</span>
  </Ring>
)
const Stars = ({ n, size = 20 }) => (
  <span style={{ color: '#e9a23b', fontSize: size, letterSpacing: 1, direction: 'ltr' }}>{'★'.repeat(n)}<span style={{ color: '#d9d2c4' }}>{'★'.repeat(5 - n)}</span></span>
)
const typed = (text, frame, from, speed = 1.2) => text.slice(0, Math.max(0, Math.floor((frame - from) / speed)))

// ---- chat side ----

const Bubble = ({ children }) => <div style={{ alignSelf: 'flex-start', background: C.sand, borderRadius: 16, padding: '12px 18px', fontSize: 20, lineHeight: 1.6, maxWidth: '92%' }}>{children}</div>
const Said = ({ children, size = 19 }) => <div style={{ fontSize: size, lineHeight: 1.65 }}>{children}</div>

const Input = ({ value, placeholder, ring }) => (
  <div style={{ marginTop: 'auto', border: `1.5px solid ${value ? C.green : C.line}`, background: '#fff', borderRadius: 16, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 19 }}>
    <span style={{ color: value ? C.ink : C.muted, lineHeight: 1.55, minHeight: 28 }}>{value || placeholder}</span>
    <Ring on={ring} r={20}>
      <span style={{ width: 36, height: 36, borderRadius: '50%', background: C.green, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 18 }}>↵</span>
    </Ring>
  </div>
)

const Welcome = ({ t }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <b style={{ fontSize: 21 }}>{t.welcome.title}</b>
    <Said>{t.welcome.text}</Said>
    {t.welcome.examples.map((e) => <Said key={e} size={17}>• {e}</Said>)}
  </div>
)

const QuestionCard = ({ q, picked, last }) => (
  <div style={{ background: '#fff', border: line, borderRadius: 16, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
    <span style={{ fontSize: 15, color: C.muted }}>{q.step}</span>
    <b style={{ fontSize: 20, lineHeight: 1.5 }}>{q.text}</b>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {q.options.map((o) => {
        const on = picked && q.picked.includes(o)
        return <span key={o} style={{ fontSize: 16, padding: '6px 13px', borderRadius: 999, border: `1.5px solid ${on ? C.green : C.line}`, background: on ? C.green : C.cream, color: on ? '#fff' : C.ink, fontWeight: on ? 700 : 400 }}>{o}</span>
      })}
    </div>
    <span style={{ border: line, borderRadius: 10, padding: '9px 12px', fontSize: 16, color: C.muted }}>{q.write}</span>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 16, color: C.muted }}>{q.skip}</span>
      <span style={{ fontSize: 16, padding: '6px 14px', borderRadius: 9, background: picked ? C.green : '#9fb3a6', color: '#fff', fontWeight: 700 }}>{last ? q.start : q.next}</span>
    </div>
  </div>
)

const PlanList = ({ t, done, checking }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
    <b style={{ fontSize: 18, color: C.muted }}>{t.plan.title}</b>
    {t.plan.steps.map((s, i) => (
      <div key={s} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 18, lineHeight: 1.5, color: i < done ? C.ink : i === done ? C.ink : '#a7aea8' }}>
        <span style={{ flex: 'none', width: 22, height: 22, marginTop: 3, borderRadius: '50%', border: `2px solid ${i < done ? C.green : '#c9c3b6'}`, background: i < done ? C.green : 'transparent', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13 }}>{i < done ? '✓' : ''}</span>
        <span style={{ fontWeight: i === done ? 700 : 400 }}>{s}</span>
      </div>
    ))}
    {checking && (
      <div style={{ display: 'flex', gap: 10, fontSize: 18, fontWeight: 700 }}>
        <span style={{ width: 22, height: 22, borderRadius: '50%', border: `2px solid ${colors.copper}` }} />
        {t.plan.checking}
      </div>
    )}
  </div>
)

// ---- preview side ----

const AppShell = ({ t, page, children, compact }) =>
  compact ? (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', background: C.cream, borderBottom: line }}>
        <span style={{ width: 34, height: 34, borderRadius: 9, background: C.green, color: C.amber, display: 'grid', placeItems: 'center', fontSize: 17, flex: 'none' }}>★</span>
        {t.app.nav.map((n, i) => (
          <span key={n} style={{ fontSize: 15, padding: '7px 11px', borderRadius: 9, whiteSpace: 'nowrap', ...(i === page ? { background: C.green, color: '#fff', fontWeight: 700 } : { color: C.ink }) }}>{n}</span>
        ))}
      </div>
      <div style={{ flex: 1, padding: '16px 16px', display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>{children}</div>
    </div>
  ) : (
  <div style={{ width: '100%', height: '100%', display: 'flex', background: '#fff' }}>
    <div style={{ width: 230, flex: 'none', background: C.cream, borderInlineEnd: line, padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, background: C.green, color: C.amber, display: 'grid', placeItems: 'center', fontSize: 20 }}>★</span>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <b style={{ fontSize: 17 }}>{t.app.name}</b>
          <span style={{ fontSize: 13, color: C.muted }}>{t.app.sub}</span>
        </div>
      </div>
      {t.app.nav.map((n, i) => (
        <span key={n} style={{ fontSize: 16, padding: '9px 12px', borderRadius: 10, ...(i === page ? { background: C.green, color: '#fff', fontWeight: 700 } : { color: C.ink }) }}>{n}</span>
      ))}
    </div>
    <div style={{ flex: 1, padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>{children}</div>
  </div>
  )

const PageHead = ({ title, sub }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <b style={{ fontSize: 28 }}>{title}</b>
    <span style={{ fontSize: 15, color: C.muted }}>{sub}</span>
  </div>
)

const Thumb = ({ art }) => <Img src={staticFile(`art/${art}.svg`)} style={{ width: 46, height: 46, borderRadius: 10, background: C.sand, objectFit: 'contain', padding: 4, flex: 'none' }} />

const ReviewsPage = ({ t, approved }) => {
  const p = t.app.pages.reviews
  return (
    <>
      <PageHead title={p.title} sub={p.sub} />
      <div style={{ display: 'flex', gap: 8 }}>
        {p.tabs.map((tab, i) => <span key={tab} style={{ fontSize: 15, padding: '5px 13px', borderRadius: 999, ...(i === 0 ? { background: C.green, color: '#fff' } : { border: line }) }}>{tab}</span>)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {p.rows.map((r, i) => {
          const status = i === 0 && approved ? p.approvedLabel : r.status
          const pending = status === p.pendingLabel
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, border: line, borderRadius: 14, padding: '10px 14px' }}>
              <Thumb art={r.art} />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <b style={{ fontSize: 16 }}>{r.product}</b>
                  <Stars n={r.stars} size={16} />
                  <span style={{ fontSize: 13, color: C.muted }}>{r.order}</span>
                </div>
                <span style={{ fontSize: 15, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.text}</span>
              </div>
              {r.photo && <Thumb art={r.photo} />}
              <span style={{ fontSize: 13, padding: '4px 10px', borderRadius: 999, background: status === p.approvedLabel ? '#e3f1e6' : pending ? '#fbefd9' : '#f6e0dc', color: status === p.approvedLabel ? '#1f6b3a' : pending ? '#9a6412' : '#9b3328', whiteSpace: 'nowrap' }}>{status}</span>
              {pending && (
                <div style={{ display: 'flex', gap: 6 }}>
                  <Ring on={i === 0 && !approved} r={8}><span style={{ fontSize: 14, padding: '5px 11px', borderRadius: 8, background: C.green, color: '#fff' }}>{p.approve}</span></Ring>
                  <span style={{ fontSize: 14, padding: '5px 11px', borderRadius: 8, border: line, alignSelf: 'center' }}>{p.reject}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

const AveragesPage = ({ t }) => {
  const p = t.app.pages.averages
  return (
    <>
      <PageHead title={p.title} sub={p.sub} />
      {p.rows.map((r) => (
        <div key={r.product} style={{ display: 'flex', alignItems: 'center', gap: 14, border: line, borderRadius: 14, padding: '12px 16px' }}>
          <Thumb art={r.art} />
          <b style={{ flex: 1, fontSize: 17 }}>{r.product}</b>
          <Stars n={Math.round(r.avg)} size={17} />
          <b style={{ fontSize: 20, direction: 'ltr' }}>{r.avg.toFixed(1)}</b>
          <span style={{ fontSize: 14, color: C.muted, width: 150 }}>{r.counts}</span>
        </div>
      ))}
    </>
  )
}

const RequestsPage = ({ t, ring }) => {
  const p = t.app.pages.requests
  return (
    <>
      <PageHead title={p.title} sub={p.sub} />
      {p.rows.map((r, i) => (
        <div key={r.order + r.product} style={{ display: 'flex', alignItems: 'center', gap: 14, border: line, borderRadius: 14, padding: '12px 16px' }}>
          <span style={{ fontSize: 15, color: C.muted, width: 70 }}>{r.order}</span>
          <Thumb art={r.art} />
          <b style={{ flex: 1, fontSize: 17 }}>{r.product}</b>
          <span style={{ fontSize: 13, padding: '4px 10px', borderRadius: 999, background: C.sand }}>{r.status}</span>
          {r.copy && <Ring on={ring && i === 1} r={8}><span style={{ fontSize: 14, padding: '6px 12px', borderRadius: 8, border: line, background: '#fff' }}>{p.copy}</span></Ring>}
        </div>
      ))}
    </>
  )
}

const ProductPage = ({ t }) => {
  const s = t.store
  return (
    <div style={{ width: '100%', height: '100%', background: '#fff', padding: '22px 30px', display: 'flex', flexDirection: 'column', gap: 18, overflow: 'hidden' }}>
      <div style={{ display: 'flex', gap: 26 }}>
        <Img src={staticFile(`art/${s.art}.svg`)} style={{ width: 230, height: 230, borderRadius: 16, background: C.sand, objectFit: 'contain', padding: 18 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
          <b style={{ fontSize: 28 }}>{s.product}</b>
          <b style={{ fontSize: 22 }}>{s.price}</b>
          <span style={{ alignSelf: 'flex-start', marginTop: 8, padding: '10px 30px', borderRadius: 10, background: '#e8432e', color: '#fff', fontSize: 18, fontWeight: 700 }}>{s.addToCart}</span>
        </div>
      </div>
      <Rise delay={10} distance={30}>
        <div style={{ border: `2px solid ${colors.copper}`, borderRadius: 16, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <b style={{ fontSize: 22 }}>{s.reviewsTitle}</b>
            <Stars n={5} size={20} />
            <b style={{ fontSize: 20, direction: 'ltr' }}>{s.avg}</b>
            <span style={{ fontSize: 15, color: C.muted }}>{s.count}</span>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            {s.reviews.map((r) => (
              <div key={r.text} style={{ flex: 1, background: C.cream, borderRadius: 12, padding: 12, display: 'flex', gap: 10 }}>
                {r.photo && <Thumb art={r.photo} />}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <Stars n={r.stars} size={15} />
                  <span style={{ fontSize: 15, lineHeight: 1.5 }}>{r.text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Rise>
    </div>
  )
}

const EmptyApp = () => (
  <div style={{ width: '100%', height: '100%', display: 'flex', background: '#fff' }}>
    <div style={{ width: 230, flex: 'none', background: C.cream, borderInlineEnd: line, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, background: '#2b3a67' }} />
        <b style={{ fontSize: 17 }}>My App</b>
      </div>
      <span style={{ fontSize: 16, padding: '9px 12px', borderRadius: 10, background: C.green, color: '#fff' }}>نظرة عامة</span>
    </div>
    <div style={{ flex: 1 }} />
  </div>
)

// ---- the scene ----

export const TutorialScene = ({ slide, frames }) => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const reel = height > width
  // shared wording (the app, the builder's labels) lives once in the listing's `tutorialShared`
  const t = { ...slide.tutorialShared, ...slide.tutorial }
  const kinds = { newChat: 3, prompt: 3, questions: 4, plan: 3, preview: 3, publish: 2 }
  const beats = useBeats(slide, frames, kinds[t.kind] || 1)
  const beat = beatOf(beats, frame)
  const since = frame - beats[beat]

  let chat = null
  let preview = <EmptyApp />
  let overlay = null
  let publishRing = false
  const request = <Bubble>{t.request}</Bubble>

  if (t.kind === 'newChat') {
    chat = <Welcome t={t} />
    overlay = (
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(20,30,24,.45)', display: 'grid', placeItems: 'center' }}>
        <Rise delay={6} distance={30}>
          <div style={{ width: 560, background: '#fff', borderRadius: 18, padding: 24, display: 'flex', flexDirection: 'column', gap: 14, color: C.ink }}>
            <b style={{ fontSize: 24 }}>{t.dialog.title}</b>
            <span style={{ fontSize: 16, color: C.muted }}>{t.dialog.sub}</span>
            <div style={{ display: 'flex', gap: 12 }}>
              {t.dialog.kinds.map((k, i) => (
                <div key={k.name} style={{ flex: 1, borderRadius: 14, padding: 14, border: `2px solid ${i === 0 && beat >= 1 ? C.green : C.line}`, background: i === 0 && beat >= 1 ? '#eef5ef' : '#fff', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <b style={{ fontSize: 19 }}>{k.name}</b>
                  <span style={{ fontSize: 14, color: C.muted }}>{k.hint}</span>
                </div>
              ))}
            </div>
            <span style={{ border: `1.5px solid ${beat >= 2 ? C.green : C.line}`, borderRadius: 10, padding: '10px 14px', fontSize: 18, color: beat >= 2 ? C.ink : C.muted }}>{beat >= 2 ? typed(t.dialog.name, frame, beats[2] + 4, 2) || t.dialog.namePlaceholder : t.dialog.namePlaceholder}</span>
            <span style={{ border: line, borderRadius: 10, padding: '10px 14px', fontSize: 16, color: C.muted, minHeight: 60 }}>{t.dialog.descPlaceholder}</span>
            <div style={{ display: 'flex', gap: 10 }}>
              <Ring on={beat >= 2 && since > 40} r={10}><span style={{ fontSize: 17, padding: '8px 16px', borderRadius: 10, background: C.green, color: '#fff', fontWeight: 700 }}>{t.dialog.start}</span></Ring>
              <span style={{ fontSize: 17, padding: '8px 16px', borderRadius: 10, border: line, alignSelf: 'center' }}>{t.dialog.close}</span>
            </div>
          </div>
        </Rise>
      </div>
    )
  } else if (t.kind === 'prompt') {
    const sent = beat >= 2
    const value = beat === 1 ? typed(t.request, frame, beats[1], 0.9) : beat === 0 ? '' : ''
    chat = sent ? (
      <>
        <Rise delay={beats[2]} distance={20}>{request}</Rise>
        <Said size={17}>{t.thinking}</Said>
        <Input placeholder={t.inputPlaceholder} />
      </>
    ) : (
      <>
        <Welcome t={t} />
        <Input value={value} placeholder={t.inputPlaceholder} ring={beat === 1 && value.length >= t.request.length} />
      </>
    )
  } else if (t.kind === 'questions') {
    const q = t.questions[Math.min(beat, t.questions.length - 1)]
    chat = (
      <>
        {request}
        <Said>{t.questionsIntro}</Said>
        <QuestionCard key={beat} q={q} picked={since > 30} last={beat === t.questions.length - 1} />
      </>
    )
  } else if (t.kind === 'plan') {
    const total = t.plan.steps.length
    const progress = Math.min(total, Math.floor((frame / (frames * 0.8)) * (total + 1)))
    chat = (
      <>
        {request}
        <PlanList t={t} done={progress} checking={progress >= total} />
      </>
    )
    preview = progress >= 1 ? <AppShell compact={reel} t={t} page={0}><ReviewsPage t={{ ...t, app: { ...t.app, pages: { ...t.app.pages, reviews: { ...t.app.pages.reviews, rows: t.app.pages.reviews.rows.slice(0, Math.min(progress, 4)) } } } }} /></AppShell> : <EmptyApp />
  } else if (t.kind === 'preview') {
    chat = (
      <>
        {request}
        <Said>{t.done.text}</Said>
        <span style={{ fontSize: 15, color: C.muted }}>{t.done.meta}</span>
      </>
    )
    preview = (
      <AppShell compact={reel} t={t} page={beat}>
        {beat === 0 && <ReviewsPage t={t} approved={since > 70} />}
        {beat === 1 && <AveragesPage t={t} />}
        {beat === 2 && <RequestsPage t={t} ring={since > 30} />}
      </AppShell>
    )
  } else if (t.kind === 'publish') {
    chat = (
      <>
        {request}
        <Said>{t.done.text}</Said>
        <span style={{ fontSize: 15, color: C.muted }}>{t.done.meta}</span>
      </>
    )
    publishRing = beat === 0
    preview = beat === 0 ? <AppShell compact={reel} t={t} page={0}><ReviewsPage t={t} approved /></AppShell> : <ProductPage t={t} />
  }

  const winW = width - (reel ? 80 : 120)
  const winH = height - (reel ? 520 : 250)
  // drawn bigger than life so it reads on a phone: the window is laid out at 1/Z of its size, then zoomed
  const Z = reel ? 1.6 : 1.12
  const pane = reel ? (['preview', 'publish'].includes(t.kind) ? 'preview' : 'chat') : 'both'
  const menu = !reel && (
    <div style={{ width: 200, flex: 'none', background: '#fff', borderInlineStart: 'none', borderInlineEnd: line, padding: '18px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Img src={staticFile('apps/bannai/logo.svg')} style={{ height: 44, alignSelf: 'flex-start', marginBottom: 14 }} />
      {t.menu.map((m, i) => <span key={m} style={{ fontSize: 17, padding: '9px 12px', borderRadius: 10, ...(i === 2 ? { background: C.sand, fontWeight: 700 } : { color: C.muted }) }}>{m}</span>)}
    </div>
  )
  const topBar = (
    <div style={{ height: 60, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', borderBottom: line, background: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 34, height: 34, borderRadius: 9, background: C.green, color: C.amber, display: 'grid', placeItems: 'center', fontSize: 17 }}>★</span>
        <b style={{ fontSize: 19 }}>{t.kind === 'newChat' ? t.bar.untitled : t.app.name}</b>
        <span style={{ fontSize: 13, color: C.muted }}>▾</span>
        <Pill dark ring={t.kind === 'newChat' && beat === 0}>+ {t.bar.newChat}</Pill>
      </div>
      {!reel && (
        <div style={{ display: 'flex', gap: 8 }}>
          <Pill ring={publishRing}>{t.bar.publish}</Pill>
          <Pill>{t.bar.preview}</Pill>
          <Pill>{t.bar.store}</Pill>
          <Pill>{t.bar.testData}</Pill>
        </div>
      )}
      {reel && <Pill ring={publishRing}>{t.bar.publish}</Pill>}
    </div>
  )
  const chatPane = (
    <div style={{ ...(reel ? { flex: 1 } : { width: 500, flex: 'none' }), display: 'flex', flexDirection: 'column', gap: 14, padding: 20, background: C.cream, ...(reel ? {} : { borderInlineEnd: line }), overflow: 'hidden' }}>{chat}</div>
  )
  const previewPane = (
    <div style={{ flex: 1, padding: reel ? 14 : 18, minWidth: 0, minHeight: 0, background: '#f4f1ea' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 14, border: line, overflow: 'hidden' }}>{preview}</div>
    </div>
  )

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: reel ? 30 : 22 }}>
      <Backdrop />
      <div style={{ position: 'relative', width: winW, display: 'flex', flexDirection: reel ? 'column' : 'row', alignItems: reel ? 'flex-start' : 'center', justifyContent: 'space-between', gap: reel ? 18 : 30 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ flex: 'none', padding: '8px 18px', borderRadius: 999, background: colors.copper, color: '#fff', fontSize: reel ? 34 : 26, fontWeight: 800 }}>{t.stepLabel}</span>
          <Title lines={[slide.headline.join(' ')]} accent={slide.accent} size={reel ? 60 : 56} maxWidth={winW - (reel ? 240 : 520)} />
        </div>
        {!reel && (
          <Rise delay={0}>
            <Brand props={slide} size={30} />
          </Rise>
        )}
      </div>
      <Rise delay={4} distance={50} style={{ position: 'relative' }}>
        <div style={{ position: 'relative', zoom: Z, width: winW / Z, height: winH / Z, borderRadius: 22, overflow: 'hidden', border: line, boxShadow: '0 30px 80px rgba(20,39,28,.22)', display: 'flex', background: '#fff', color: C.ink, direction: 'rtl' }}>
          {menu}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {topBar}
            <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
              {pane !== 'preview' && chatPane}
              {pane !== 'chat' && previewPane}
            </div>
          </div>
          {overlay}
        </div>
      </Rise>
    </AbsoluteFill>
  )
}
