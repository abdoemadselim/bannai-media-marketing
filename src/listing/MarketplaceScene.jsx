import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { colors } from '../theme'
import { Backdrop, Brand, Rise, Title } from '../components/EndCard'

// A step of the marketplace tutorial (a slide's `tutorial`: { scene: 'marketplace', kind, stepLabel, at }),
// drawn after BannAi's «المتجر» at app.bannai.tech/apps (public/apps/marketplace/captures) and its source
// (../bannai/src/features/marketplace: AppCard, EnableDialog, the details page). `kind` picks the screen:
//   grid     the side menu's «المتجر» ringed, the app cards, then each card in turn
//   details  an app's page: header and about, the features, then «ضمن اشتراكك في بناي.» ringed
//   enable   «تفعيل» ringed, the dialog of what the app does with the store's data, «تفعيل», the toast
//   open     the card now «مفعّل» with «فتح», then the app: «اختر نوع العرض», «خصم الكمية» picked
//   many     one subscription card, then the apps under it turning «مفعّل» one by one (the reel's
//            «one subscription, many apps»); `before: true` is the problem first: generic apps (`t.before`),
//            each with its own subscription tag, and no BannAi subscription card
//   store    the product page with the offer under add-to-cart, 3 pieces picked, the cart's discount
// Things change on the dialogue turns (`at`), or at even shares of the scene. Rows are demo data.
export const C = { green: '#1e3a2a', sand: '#f3ecdf', cream: '#fbf7f0', page: '#f4ece0', ink: '#223229', muted: '#6b776f', line: '#e6dccb', amber: '#f3b55f', emerald: '#047857' }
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

export const Ring = ({ on, children, r = 12, style }) => (
  <span style={{ display: 'inline-flex', borderRadius: r + 6, padding: 4, boxShadow: on ? `0 0 0 4px ${colors.copper}` : '0 0 0 4px transparent', ...style }}>{children}</span>
)
const Btn = ({ children, dark, ring, wide, size = 17 }) => (
  <Ring on={ring} r={10} style={wide ? { display: 'flex', width: '100%' } : undefined}>
    <span style={{ flex: wide ? 1 : 'none', textAlign: 'center', fontSize: size, fontWeight: 700, padding: '9px 20px', borderRadius: 10, whiteSpace: 'nowrap', ...(dark ? { background: C.green, color: '#fff' } : { border: line, background: '#fff', color: C.ink }) }}>{children}</span>
  </Ring>
)
const Art = ({ name, size, style }) => <Img src={staticFile(`art/${name}.svg`)} style={{ width: size, height: size, objectFit: 'contain', ...style }} />

const Icon = ({ app, size = 64 }) => (
  <span style={{ width: size, height: size, flex: 'none', borderRadius: size * 0.26, border: '3px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,.15)', background: C.green, color: C.cream, display: 'grid', placeItems: 'center', overflow: 'hidden', fontSize: size * 0.42, fontWeight: 800 }}>
    {app.icon ? <Img src={staticFile(app.icon)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : app.letter}
  </span>
)
const Cover = ({ app, height }) => (
  <div style={{ height, background: `linear-gradient(135deg, ${app.tint}, #fffaf0)`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6, paddingBottom: 6, overflow: 'hidden' }}>
    {app.cover.map((a, i) => <Art key={a} name={a} size={height * (i === 1 ? 0.92 : 0.74)} />)}
  </div>
)

// ---- the marketplace grid ----

const AppCard = ({ t, app, enabled, ring, ringOpen, ringDetails, reel }) => (
  <Ring on={ring} r={18} style={{ display: 'flex', flex: 1, minWidth: 0 }}>
    <div style={{ position: 'relative', flex: 1, background: '#fff', border: line, borderRadius: 18, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Cover app={app} height={reel ? 90 : 120} />
      {enabled && <span style={{ position: 'absolute', top: 12, insetInlineStart: 12, background: C.emerald, color: '#fff', fontSize: 14, fontWeight: 700, padding: '4px 12px', borderRadius: 999 }}>✓ {t.enabledFlag}</span>}
      <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        <div style={{ marginTop: -30 }}><Icon app={app} /></div>
        <b style={{ fontSize: 20 }}>{app.name}</b>
        <span style={{ fontSize: 15, lineHeight: 1.6, color: C.ink, display: '-webkit-box', WebkitLineClamp: reel ? 2 : 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{app.brief}</span>
        <div style={{ marginTop: 'auto', display: 'flex', gap: 8, paddingTop: 6 }}>
          {enabled ? <Btn dark ring={ringOpen}>{t.open}</Btn> : (<><Btn dark size={15}>{t.enable}</Btn><Btn ring={ringDetails} size={15}>{t.details}</Btn></>)}
        </div>
      </div>
    </div>
  </Ring>
)

export const Grid = ({ t, show, ringCard, enabledApp, ringOpen, ringDetails, reel }) => (
  <div style={{ padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18 }}>
    <b style={{ fontSize: 30 }}>▤ {t.heading}</b>
    <span style={{ alignSelf: 'flex-start', width: reel ? '100%' : 420, boxSizing: 'border-box', background: '#fff', border: line, borderRadius: 12, padding: '11px 16px', fontSize: 16, color: C.muted }}>⌕ {t.search}</span>
    {show && (
      <div style={{ display: 'flex', flexWrap: reel ? 'wrap' : 'nowrap', gap: 18 }}>
        {t.apps.map((app, i) => (
          <Rise key={app.name} delay={4 + i * 5} distance={40} style={{ display: 'flex', flex: reel ? '0 0 calc(50% - 9px)' : 1, minWidth: 0 }}>
            <AppCard reel={reel} t={t} app={app} enabled={enabledApp === i} ring={ringCard === i} ringOpen={ringOpen && enabledApp === i} ringDetails={ringDetails && i === t.detail.app} />
          </Rise>
        ))}
      </div>
    )}
  </div>
)

// ---- one subscription, many apps ----

const AppRow = ({ t, app, enabled, delay, tag }) => (
  <Rise delay={delay} distance={30} style={{ display: 'flex' }}>
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: enabled ? `2px solid ${C.emerald}` : line, borderRadius: 18, padding: '16px 16px' }}>
      {app.symbol ? (
        <span style={{ width: 68, height: 68, flex: 'none', borderRadius: 18, background: '#e7e2d8', color: '#8a8478', display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 800 }}>{app.symbol}</span>
      ) : (
        <Icon app={app} size={68} />
      )}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
        <b style={{ fontSize: 21 }}>{app.name}</b>
        <span style={{ fontSize: 15, lineHeight: 1.5, color: C.muted, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{app.brief}</span>
      </div>
      {tag ? (
        <span style={{ flex: 'none', background: '#fbe3dc', color: '#a33a2a', fontSize: 14, fontWeight: 700, padding: '6px 12px', borderRadius: 999 }}>{tag}</span>
      ) : enabled ? (
        <span style={{ flex: 'none', background: C.emerald, color: '#fff', fontSize: 14, fontWeight: 700, padding: '6px 12px', borderRadius: 999 }}>✓ {t.enabledFlag}</span>
      ) : (
        <Btn dark size={14}>{t.enable}</Btn>
      )}
    </div>
  </Rise>
)

const Many = ({ t, on, ringPrice, before }) => {
  const d = t.detail
  if (before) {
    return (
      <div style={{ height: '100%', boxSizing: 'border-box', padding: '18px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
        {t.beforeApps.map((app, i) => <AppRow key={app.name} t={t} app={app} tag={t.beforeTag} delay={6 + i * 7} />)}
      </div>
    )
  }
  // more than five apps go in two columns, under the subscription card
  const many = t.apps.length > 5
  return (
    <div style={{ height: '100%', boxSizing: 'border-box', padding: '18px 22px', display: 'grid', gridTemplateColumns: many ? '1fr 1fr' : '1fr', alignContent: 'center', gap: many ? 12 : 16 }}>
      <Ring on={ringPrice} r={16} style={{ display: 'flex', gridColumn: '1 / -1' }}>
        <div style={{ flex: 1, background: C.green, color: '#fff', borderRadius: 16, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <Img src={staticFile('apps/bannai/logo-light.svg')} style={{ height: 46 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <b style={{ fontSize: 21 }}>{d.priceTitle}</b>
            <span style={{ fontSize: 16, color: '#dfe9e2' }}>{d.included}</span>
          </div>
        </div>
      </Ring>
      {t.apps.map((app, i) => <AppRow key={app.name} t={t} app={app} enabled={i < on} delay={6 + i * (many ? 3 : 5)} />)}
    </div>
  )
}

// ---- an app's details page ----

const SideCard = ({ title, children }) => (
  <div style={{ background: '#fff', border: line, borderRadius: 16, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
    <b style={{ fontSize: 20 }}>{title}</b>
    {children}
  </div>
)

const Details = ({ t, scroll, ringPrice, ringEnable, enabled, reel }) => {
  const d = t.detail
  const app = t.apps[d.app]
  return (
    <div style={{ display: 'flex', flexDirection: reel ? 'column-reverse' : 'row', justifyContent: 'flex-end', gap: reel ? 16 : 22, padding: reel ? '18px 22px' : '22px 30px', height: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
      <div style={{ flex: reel ? 'none' : 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, transform: `translateY(${-scroll}px)` }}>
        <span style={{ fontSize: 14, color: C.muted }}>{d.breadcrumb} ‹ {app.name}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Icon app={app} size={70} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <b style={{ fontSize: 28 }}>{app.name}</b>
            <span style={{ fontSize: 14, color: C.muted }}>{d.version}</span>
          </div>
        </div>
        <div style={{ borderRadius: 16, overflow: 'hidden', border: line, flex: 'none' }}><Cover app={app} height={reel ? 150 : 230} /></div>
        <div style={{ background: '#fff', border: line, borderRadius: 16, padding: 18, display: 'flex', flexDirection: 'column', gap: 8, flex: 'none' }}>
          <b style={{ fontSize: 21 }}>{d.about}</b>
          <span style={{ fontSize: 17, lineHeight: 1.7 }}>{d.aboutText}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 'none' }}>
          <b style={{ fontSize: 22 }}>{d.features}</b>
          <span style={{ fontSize: 14, color: C.muted }}>{d.featuresHint}</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, flex: 'none' }}>
          {d.featureList.map((f) => (
            <div key={f.text} style={{ width: f.big || reel ? '100%' : 'calc(50% - 6px)', boxSizing: 'border-box', borderRadius: 16, padding: 16, display: 'flex', gap: 14, alignItems: 'flex-start', ...(f.big ? { background: C.green, color: '#fff' } : { background: '#fff', border: line }) }}>
              <span style={{ width: 46, height: 46, flex: 'none', borderRadius: 12, background: f.color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 800 }}>{f.icon}</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {f.title && <b style={{ fontSize: 18 }}>{f.title}</b>}
                <span style={{ fontSize: 15, lineHeight: 1.6, color: f.big ? '#e8efe9' : C.muted }}>{f.text}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ width: reel ? '100%' : 300, flex: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Ring on={ringPrice} r={16} style={{ display: 'flex', gridColumn: '1 / -1' }}>
          <div style={{ flex: 1 }}>
            <SideCard title={d.priceTitle}>
              <span style={{ fontSize: 16, color: C.muted }}>{d.included}</span>
              <Btn dark wide ring={ringEnable}>{enabled ? t.open : t.enable}</Btn>
              <span style={{ fontSize: 14, textAlign: 'center' }}>⛉ {d.permissionsLink}</span>
            </SideCard>
          </div>
        </Ring>
        {!reel && <SideCard title={d.contactTitle}>
          <span style={{ fontSize: 15, color: C.muted }}>{d.contactBody}</span>
          <Btn wide size={15}>{d.contactButton}</Btn>
        </SideCard>}
      </div>
    </div>
  )
}

const Dialog = ({ t, ringConfirm, reel }) => {
  const g = t.dialog
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(20,30,24,.45)', display: 'grid', placeItems: 'center' }}>
      <Rise delay={0} distance={30}>
        <div style={{ width: reel ? 540 : 600, background: '#fff', borderRadius: 18, padding: 26, display: 'flex', flexDirection: 'column', gap: 14, color: C.ink }}>
          <b style={{ fontSize: 25 }}>{g.title}</b>
          <span style={{ fontSize: 16, color: C.muted, lineHeight: 1.6 }}>{g.sub}</span>
          {g.groups.map((gr) => (
            <div key={gr.title} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 14, color: C.muted }}>{gr.title}</span>
              {gr.lines.map((l) => <span key={l} style={{ fontSize: 16 }}>• {l}</span>)}
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
            <Btn size={16}>{g.cancel}</Btn>
            <Btn dark ring={ringConfirm} size={16}>{g.confirm}</Btn>
          </div>
        </div>
      </Rise>
    </div>
  )
}

const Toast = ({ text }) => (
  <div style={{ position: 'absolute', bottom: 28, left: 28 }}>
    <Rise delay={0} distance={30}>
      <div style={{ background: '#fff', border: line, borderRadius: 14, padding: '14px 22px', boxShadow: '0 12px 30px rgba(0,0,0,.15)', fontSize: 18, fontWeight: 700, display: 'flex', gap: 10, alignItems: 'center' }}>
        <span style={{ width: 26, height: 26, borderRadius: '50%', background: C.emerald, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 15 }}>✓</span>
        {text}
      </div>
    </Rise>
  </div>
)

// ---- inside the app ----

const InApp = ({ t, picked, reel }) => {
  const a = t.inApp
  const app = t.apps[t.detail.app]
  return (
    <div style={{ padding: reel ? '18px 22px' : '24px 30px', display: 'flex', flexDirection: 'column', gap: reel ? 14 : 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Icon app={app} size={48} />
        <b style={{ fontSize: 22 }}>{app.name}</b>
      </div>
      <b style={{ fontSize: 28 }}>{a.title}</b>
      <div style={{ display: 'grid', gridTemplateColumns: reel ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: 16 }}>
        {a.types.map((ty, i) => (
          <Rise key={ty.title} delay={4 + i * 3} distance={30} style={{ display: 'flex' }}>
            <div style={{ flex: 1, background: '#fff', borderRadius: 16, padding: 18, display: 'flex', flexDirection: 'column', gap: 10, border: picked && i === 0 ? `3px solid ${colors.copper}` : line, boxShadow: picked && i === 0 ? '0 10px 30px rgba(0,0,0,.12)' : 'none' }}>
              <span style={{ width: 50, height: 50, borderRadius: '50%', background: `${ty.tint}22`, color: ty.tint, display: 'grid', placeItems: 'center', fontSize: 24, fontWeight: 800 }}>{ty.icon}</span>
              <b style={{ fontSize: 19 }}>{ty.title}</b>
              <span style={{ fontSize: 15, color: C.muted, lineHeight: 1.6 }}>{ty.text}</span>
              <span style={{ marginTop: 'auto', fontSize: 14, lineHeight: 1.5, color: ty.tint, background: `${ty.tint}12`, borderRadius: 10, padding: '8px 12px' }}><b>{a.fitLabel}</b> {ty.fit}</span>
            </div>
          </Rise>
        ))}
      </div>
    </div>
  )
}

// ---- the store ----

const Store = ({ t, picked, cart, reel }) => {
  const s = t.store
  return (
    <div style={{ width: '100%', height: '100%', background: '#fff', display: 'flex', flexDirection: reel ? 'column' : 'row', gap: reel ? 18 : 40, padding: reel ? '22px 24px' : '34px 44px', boxSizing: 'border-box', position: 'relative' }}>
      <div style={{ width: reel ? '100%' : 420, height: reel ? 260 : 480, flex: 'none', borderRadius: 18, background: `linear-gradient(160deg, #fbe9e2, ${C.sand})`, display: 'grid', placeItems: 'center' }}>
        <Art name={s.art} size={reel ? 240 : 380} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 560 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexDirection: reel ? 'row' : 'column', gap: 14 }}>
          <b style={{ fontSize: reel ? 28 : 32 }}>{s.product}</b>
          <b style={{ fontSize: 26 }}>{s.price}</b>
        </div>
        <span style={{ padding: '13px 0', textAlign: 'center', borderRadius: 12, background: C.green, color: '#fff', fontSize: 20, fontWeight: 700 }}>{s.addToCart}</span>
        <Rise delay={8} distance={30}>
          <div style={{ border: `2px solid ${colors.copper}`, background: C.cream, borderRadius: 18, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <b style={{ fontSize: 21 }}>{s.offerTitle}</b>
            {s.rows.map((r, i) => {
              const on = picked ? i === 1 : i === 0
              return (
                <div key={r.title} style={{ position: 'relative', background: '#fff', borderRadius: 14, padding: '14px 18px', border: on ? `2.5px solid ${C.green}` : line, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: r.flag ? 8 : 0 }}>
                  {r.flag && <span style={{ position: 'absolute', top: -14, insetInlineEnd: 20, background: C.green, color: '#fff', fontSize: 13, padding: '3px 12px', borderRadius: 999 }}>{s.flag}</span>}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <b style={{ fontSize: 19 }}>{r.title}</b>
                    <span style={{ fontSize: 15, color: C.muted }}>{r.sub}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
                    <b style={{ fontSize: 19 }}>{r.value}</b>
                    <span style={{ fontSize: 15, color: C.muted, textDecoration: 'line-through' }}>{r.was}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </Rise>
      </div>
      {cart && (
        <div style={{ position: 'absolute', ...(reel ? { left: 0, right: 0, bottom: 0, borderRadius: '22px 22px 0 0', boxShadow: '0 -20px 50px rgba(0,0,0,.18)' } : { top: 0, bottom: 0, left: 0, width: 420 }), background: '#fff', borderInlineStart: line, boxShadow: '20px 0 50px rgba(0,0,0,.12)', padding: 26, display: 'flex', flexDirection: 'column', gap: 16, boxSizing: 'border-box' }}>
          <b style={{ fontSize: 26 }}>{s.cartTitle}</b>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, border: line, borderRadius: 14, padding: 12 }}>
            <Art name={s.art} size={64} style={{ background: C.sand, borderRadius: 10 }} />
            <b style={{ fontSize: 18 }}>{s.cartLine}</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, padding: '10px 14px', borderRadius: 12, background: '#e3f1e6', color: '#1f6b3a', fontWeight: 700, boxShadow: `0 0 0 3px ${colors.copper}` }}>
            <span>{s.discountLabel}</span>
            <span style={{ direction: 'rtl' }}>{s.discount}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 21, fontWeight: 800, borderTop: line, paddingTop: 14 }}>
            <span>{s.totalLabel}</span>
            <span>{s.total}</span>
          </div>
        </div>
      )}
    </div>
  )
}

// ---- the scene ----

export const MarketplaceScene = ({ slide, frames }) => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const t = { ...slide.tutorialShared, ...slide.tutorial }
  const beats = useBeats(slide, frames, 3)
  const beat = beatOf(beats, frame)
  const since = frame - beats[beat]
  const step1 = t.stepLabel !== 'درس'
  const reel = height > width

  let body = null
  let overlay = null
  let menuRing = false
  let storefront = false

  if (t.kind === 'grid') {
    menuRing = step1 && beat === 0
    // in the last beat each card is ringed in turn, as the line names it
    const per = Math.max(30, Math.round((frames - beats[2]) / 3.4))
    const ringCard = step1 && beat === 2 ? Math.min(2, Math.floor(since / per)) : -1
    body = <Grid reel={reel} t={t} show={!step1 || beat >= 1} ringCard={step1 ? ringCard : -1} enabledApp={-1} ringDetails={false} />
  } else if (t.kind === 'details') {
    const scroll = beat >= 1 ? interpolate(frame - beats[1], [0, 30], [0, 400], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0
    body = beat === 0 && since < 26 ? <Grid reel={reel} t={t} show ringDetails enabledApp={-1} /> : <Details reel={reel} t={t} scroll={scroll} ringPrice={beat === 2} />
  } else if (t.kind === 'enable') {
    const done = beat === 2 && since > 55
    body = <Details reel={reel} t={t} scroll={0} ringEnable={beat === 0} enabled={done} />
    if (beat >= 1 && !done) overlay = <Dialog reel={reel} t={t} ringConfirm={beat === 2} />
    if (done) overlay = <Toast text={t.dialog.toast} />
  } else if (t.kind === 'open') {
    body = beat === 0 && since < 45 ? <Grid reel={reel} t={t} show enabledApp={t.detail.app} ringOpen /> : <InApp reel={reel} t={t} picked={beat >= 1} />
  } else if (t.kind === 'many') {
    // each app turns «مفعّل» in turn across the line that names them
    const n = t.apps.length
    const per = (frames * 0.8) / (n + 1)
    const on = Math.max(0, Math.min(n, Math.floor((frame - per * 0.6) / per)))
    body = <Many t={t} on={on} before={t.before} ringPrice={!t.before && on >= n} />
  } else if (t.kind === 'store') {
    storefront = true
    body = <Store reel={reel} t={t} picked={beat >= 1} cart={beat >= 2} />
  }

  const winW = width - (reel ? 80 : 120)
  const winH = height - (reel ? 560 : 250)
  // drawn bigger than life on a phone: laid out at 1/Z of its size, then zoomed
  const Z = reel ? 1.6 : 1.12
  const menu = (
    <div style={{ width: 210, flex: 'none', background: C.cream, borderInlineEnd: line, padding: '18px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Img src={staticFile('apps/bannai/logo.svg')} style={{ height: 44, alignSelf: 'flex-start', marginBottom: 14 }} />
      {t.menu.map((m, i) => (
        <Ring key={m} on={menuRing && i === 1} r={10} style={{ display: 'flex' }}>
          <span style={{ flex: 1, fontSize: 17, padding: '9px 12px', borderRadius: 10, ...(i === 1 ? { background: '#fff', fontWeight: 700, boxShadow: '0 1px 4px rgba(0,0,0,.08)' } : { color: C.muted }) }}>{m}</span>
        </Ring>
      ))}
    </div>
  )
  const topBar = (
    <div style={{ height: 56, flex: 'none', display: 'flex', alignItems: 'center', padding: '0 20px', borderBottom: line, background: C.cream }}>
      <span style={{ fontSize: 15, color: C.muted }}>▢ {t.storeName} ▾</span>
    </div>
  )
  const browserBar = (
    <div style={{ height: 56, flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', borderBottom: line, background: C.sand }}>
      <span style={{ display: 'flex', gap: 7, direction: 'ltr' }}>{['#e8665a', '#f0bd4f', '#5fc15a'].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c }} />)}</span>
      <span style={{ flex: 1, background: '#fff', borderRadius: 999, padding: '7px 18px', fontSize: 15, color: C.muted }}>{t.store.storeTitle}</span>
    </div>
  )

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 22 }}>
      <Backdrop />
      <div style={{ position: 'relative', width: winW, display: 'flex', flexDirection: reel ? 'column' : 'row', alignItems: reel ? 'flex-start' : 'center', justifyContent: 'space-between', gap: reel ? 20 : 30 }}>
        {reel && (
          <Rise delay={0}>
            <Brand props={slide} size={34} />
          </Rise>
        )}
        <div style={{ display: 'flex', flexDirection: reel ? 'column' : 'row', alignItems: reel ? 'flex-start' : 'center', gap: 18 }}>
          {t.stepLabel && <span style={{ flex: 'none', padding: '8px 18px', borderRadius: 999, background: colors.copper, color: '#fff', fontSize: reel ? 34 : 26, fontWeight: 800 }}>{t.stepLabel}</span>}
          <Title lines={[slide.headline.join(' ')]} accent={slide.accent} size={reel ? 64 : 56} maxWidth={reel ? winW : winW - 520} />
        </div>
        {!reel && (
          <Rise delay={0}>
            <Brand props={slide} size={30} />
          </Rise>
        )}
      </div>
      <Rise delay={4} distance={50} style={{ position: 'relative' }}>
        <div style={{ position: 'relative', zoom: Z, width: winW / Z, height: winH / Z, borderRadius: 22, overflow: 'hidden', border: line, boxShadow: '0 30px 80px rgba(20,39,28,.22)', display: 'flex', background: C.page, color: C.ink, direction: 'rtl' }}>
          {!storefront && !reel && menu}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {storefront ? browserBar : topBar}
            <div style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>{body}</div>
          </div>
          {overlay}
        </div>
      </Rise>
    </AbsoluteFill>
  )
}
