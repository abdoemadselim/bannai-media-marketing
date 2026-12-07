// Illustrative cards ("pieces") drawn in HTML in the app's own style, from data in the listing
// file (`slides[n].pieces`) or the ad props (`features[n].pieces`). Slides, the card cover,
// posters and videos show these instead of screenshots: sharp at any size, the text is exactly
// what the file says (so no real merchant data), and product pictures are illustrations from
// public/art/. The captures are only the reference for what to draw. Keep pieces true to what
// the app really shows: the same kinds of cards, fields and states.
//
// `color` on a piece overrides the app color for that card (a storefront widget in the merchant's
// chosen color).
//
// No Node imports here: Remotion bundles this file too. `ctx.imageUrl` turns a public/ path
// into a URL (file:// for the HTML renders, staticFile() in Remotion).

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const stroke = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
export const ICONS = {
  cart: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" ${stroke}><path d="M5 7h14l-1 14H6zM9 7a3 3 0 0 1 6 0"/></svg>`,
  gift: `<svg viewBox="0 0 24 24" ${stroke}><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3 8 4s0 4 4 4zm0 0s1.5-5 4-4 0 4-4 4z"/></svg>`,
  star: `<svg viewBox="0 0 24 24" ${stroke}><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/></svg>`,
  truck: `<svg viewBox="0 0 24 24" ${stroke}><path d="M2 6h12v10H2zM14 10h4l4 4v2h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>`,
  percent: `<svg viewBox="0 0 24 24" ${stroke}><path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg>`,
  tag: `<svg viewBox="0 0 24 24" ${stroke}><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/></svg>`,
  ticket: `<svg viewBox="0 0 24 24" ${stroke}><path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3zM14 6v12"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" ${stroke}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" ${stroke}><path d="M3 3v18h18M7 15l4-4 3 3 6-6"/></svg>`,
  users: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/></svg>`,
  user: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`,
  box: `<svg viewBox="0 0 24 24" ${stroke}><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/></svg>`,
  coin: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 9.5h4.5a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3H15"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" ${stroke}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="11" cy="11" r="7"/><path d="m21 21-4-4"/></svg>`,
  done: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" ${stroke}><path d="m5 12 5 5 9-10"/></svg>`,
  up: `<svg viewBox="0 0 24 24" ${stroke}><path d="M12 19V5m-6 6 6-6 6 6"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" ${stroke}><path d="M12 5v14M5 12h14"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" ${stroke}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" ${stroke}><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" ${stroke}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/></svg>`,
  doc: `<svg viewBox="0 0 24 24" ${stroke}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" ${stroke}><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" ${stroke}><path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg>`,
  fire: `<svg viewBox="0 0 24 24" ${stroke}><path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1 2-2 3-4 3 0-3-1-5-3-7 0 4-3 7-3 11a7 7 0 0 0 7 9z"/></svg>`,
  close: `<svg viewBox="0 0 24 24" ${stroke}><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  palette: `<svg viewBox="0 0 24 24" ${stroke}><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.5-.8 1.5-1.5 0-1.4-1.3-1.6-1.3-3 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15.5" cy="7.5" r="1"/></svg>`,
}
const icon = (name) => ICONS[name] || ICONS.sparkle

const img = (p, ctx, cls = 'thumb') =>
  p.image ? `<span class="${cls}" style="background-image:url('${ctx.imageUrl(p.image)}')"></span>` : p.icon ? `<span class="${cls} ic">${icon(p.icon)}</span>` : ''
const pills = (list = []) => (list.length ? `<div class="pills">${list.map((t, i) => `<span class="pill${i ? '' : ' on'}">${esc(t)}</span>`).join('')}</div>` : '')
const line = (l) => `<div class="meta">${icon(l.icon)}<span>${esc(l.text)}</span></div>`
const btn = (text, ghost) => (text ? `<div class="btn${ghost ? ' ghost' : ''}">${esc(text)}</div>` : '')
const check = (on) => `<span class="chk${on ? ' on' : ''}">${on ? ICONS.check : ''}</span>`
const head = (p) => (p.title ? `<div class="ph">${p.icon ? `<span class="ph-ic">${icon(p.icon)}</span>` : ''}<h4>${esc(p.title)}</h4>${p.badge ? `<span class="pill on">${esc(p.badge)}</span>` : ''}</div>` : '')

const PIECES = {
  // A number tile: "Active members 1,240 +12%".
  stat: (p) => `<div class="piece pad"><div class="stat-top"><span class="sub">${esc(p.label)}</span>${p.icon ? `<span class="ph-ic">${icon(p.icon)}</span>` : ''}</div>
    <div class="big">${esc(p.value)}</div>${p.delta ? `<div class="delta${p.down ? ' down' : ''}">${ICONS.up}<span>${esc(p.delta)}</span></div>` : p.note ? `<div class="sub">${esc(p.note)}</div>` : ''}</div>`,

  // A record card (an order, a customer, a rule): pills, a title, icon lines, a status.
  record: (p, ctx) => `<div class="piece pad rec">${img(p, ctx, 'avatar')}<div class="col">${pills(p.pills)}<h3>${esc(p.title)}</h3>${(p.lines || []).map(line).join('')}${p.status ? `<div class="meta ok">${ICONS.done}<span>${esc(p.status)}</span></div>` : ''}</div></div>`,

  // A product tile with its illustration, price, an optional old price, badge and button.
  product: (p, ctx) => `<div class="piece prod"><div class="pic" style="${p.image ? `background-image:url('${ctx.imageUrl(p.image)}')` : ''}">${p.badge ? `<span class="tagb">${esc(p.badge)}</span>` : ''}</div>
    <div class="pb"><h3>${esc(p.title)}</h3>${p.rating ? `<div class="meta star">${ICONS.star}<span>${esc(p.rating)}</span></div>` : ''}
    <div class="price"><b>${esc(p.price)}</b>${p.was ? `<s>${esc(p.was)}</s>` : ''}</div>${btn(p.button)}</div></div>`,

  // A list or table: rows of thumbnail/icon, title, a sub line, a value and an optional pill.
  // Copies of real widgets: a row's `check` (true/false) draws a checkbox, `was` an old price
  // struck through next to `value`; `boxed` draws each row as an option card (`selected` one
  // outlined, `flag` a badge on its top edge); the piece's `total`, `note` and `button` close it.
  list: (p, ctx) => `<div class="piece pad">${head(p)}<div class="rows${p.boxed ? ' boxed' : ''}">${(p.rows || [])
    .map((r) => `<div class="row${p.boxed ? ' box' : ''}${r.selected ? ' sel' : ''}">${r.flag ? `<span class="flag">${esc(r.flag)}</span>` : ''}${r.check != null ? check(r.check) : ''}${img(r, ctx)}<div class="rt"><b>${esc(r.title)}</b>${r.sub ? `<span>${esc(r.sub)}</span>` : ''}</div>${r.pill ? `<span class="pill${r.pillOn === false ? '' : ' on'}">${esc(r.pill)}</span>` : ''}${r.value ? `<span class="val">${esc(r.value)}${r.was ? `<s>${esc(r.was)}</s>` : ''}</span>` : ''}</div>`)
    .join('')}</div>${p.total ? `<div class="tot">${p.totalLabel ? `<span>${esc(p.totalLabel)}</span>` : ''}<b>${esc(p.total)}</b>${p.was ? `<s>${esc(p.was)}</s>` : ''}</div>` : ''}${p.note ? `<div class="sub">${esc(p.note)}</div>` : ''}${btn(p.button)}</div>`,

  // A bar chart: `bars` (numbers), optional `compare` (a second, lighter series) and `labels`.
  chart: (p) => {
    const max = Math.max(...p.bars, ...(p.compare || []), 1)
    return `<div class="piece pad">${head(p)}${p.value ? `<div class="big sm">${esc(p.value)}</div>` : ''}<div class="bars">${p.bars
      .map((v, i) => `<div class="bar-g">${p.compare ? `<i class="b2" style="height:${(p.compare[i] / max) * 100}%"></i>` : ''}<i style="height:${(v / max) * 100}%"></i></div>`)
      .join('')}</div>${p.labels ? `<div class="bl">${p.labels.map((l) => `<span>${esc(l)}</span>`).join('')}</div>` : ''}${p.legend ? `<div class="legend">${p.legend.map((l, i) => `<span><i class="${i ? 'b2' : ''}"></i>${esc(l)}</span>`).join('')}</div>` : ''}</div>`
  },

  // Settings with switches: { label, sub, on }.
  toggles: (p) => `<div class="piece pad">${head(p)}<div class="rows">${(p.items || [])
    .map((t) => `<div class="row"><div class="rt"><b>${esc(t.label)}</b>${t.sub ? `<span>${esc(t.sub)}</span>` : ''}</div><span class="sw${t.on ? ' on' : ''}"><i></i></span></div>`)
    .join('')}</div></div>`,

  // A coupon / reward ticket: big value, title, code.
  coupon: (p) => `<div class="piece coupon"><div class="cv"><span class="cv-ic">${icon(p.icon || 'ticket')}</span><b>${esc(p.value)}</b></div><div class="cb"><h3>${esc(p.title)}</h3>${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ''}${p.code ? `<div class="code">${esc(p.code)}</div>` : ''}</div></div>`,

  // The app's widget inside the storefront: a header in the app color, a big number, rows, a button.
  widget: (p) => `<div class="piece widget"><div class="wh"><span class="ph-ic">${icon(p.icon || 'gift')}</span><b>${esc(p.title)}</b></div>
    <div class="wb">${p.big ? `<div class="sub">${esc(p.bigLabel || '')}</div><div class="big">${esc(p.big)}</div>` : ''}${p.progress != null ? `<div class="prog"><i style="width:${p.progress}%"></i></div>${p.progressLabel ? `<div class="sub">${esc(p.progressLabel)}</div>` : ''}` : ''}
    <div class="rows">${(p.items || []).map((r) => `<div class="row">${r.icon ? `<span class="thumb ic">${icon(r.icon)}</span>` : ''}<div class="rt"><b>${esc(r.text)}</b></div>${r.value ? `<span class="val">${esc(r.value)}</span>` : ''}</div>`).join('')}</div>${btn(p.button)}</div></div>`,

  // Products bought together: their illustrations joined by +, the total and a button.
  // `rows` ([{ title, value, check }]) lists them under the pictures with checkboxes and prices.
  bundle: (p, ctx) => `<div class="piece pad">${head(p)}<div class="bun n${(p.items || []).length}">${(p.items || [])
    .map((it, i) => `${i ? `<span class="plus">${ICONS.plus}</span>` : ''}<div class="bi"><span class="thumb lg" style="background-image:url('${ctx.imageUrl(it.image)}')"></span>${it.title ? `<span>${esc(it.title)}</span>` : ''}</div>`)
    .join('')}</div>${p.rows ? `<div class="rows">${p.rows.map((r) => `<div class="row">${r.check != null ? check(r.check) : ''}<div class="rt"><b>${esc(r.title)}</b></div><span class="val lt">${esc(r.value)}</span></div>`).join('')}</div>` : ''}<div class="price"><b>${esc(p.total)}</b>${p.was ? `<s>${esc(p.was)}</s>` : ''}${p.save ? `<span class="pill on">${esc(p.save)}</span>` : ''}</div>${btn(p.button)}</div>`,

  // Look settings: color swatches (one picked), and optional option chips.
  // `sub` under the title, `label` over the swatches, `custom` a square for any color (picked when `active` is past the list).
  swatches: (p) => `<div class="piece pad">${head(p)}${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ''}${p.label ? `<div class="flab">${esc(p.label)}</div>` : ''}<div class="sws">${(p.colors || []).map((c, i) => `<span class="swc${i === (p.active ?? 0) ? ' on' : ''}" style="background:${esc(c)}"></span>`).join('')}${p.custom ? `<span class="swc sq${(p.active ?? 0) >= (p.colors || []).length ? ' on' : ''}" style="background:${esc(p.custom)}"></span>` : ''}</div>${p.options ? `<div class="pills">${p.options.map((o, i) => `<span class="pill${i === (p.option ?? 0) ? ' on' : ''}">${esc(o)}</span>`).join('')}</div>` : ''}</div>`,

  // A window over the store page: close mark, a round icon, title, text, an optional code, a button.
  popup: (p) => `<div class="piece popup"><span class="px">${ICONS.close}</span><span class="pi">${icon(p.icon || 'tag')}</span><h3>${esc(p.title)}</h3>${p.text ? `<div class="sub">${esc(p.text)}</div>` : ''}${p.code ? `<div class="code">${esc(p.code)}</div>` : ''}${btn(p.button)}</div>`,

  // A bar across the top of the store: an icon, the text, an optional code or button.
  bar: (p) => `<div class="piece wide sbar">${icon(p.icon || 'truck')}<span class="bt">${esc(p.text)}</span>${p.code ? `<span class="bc">${esc(p.code)}</span>` : ''}${p.button ? `<span class="bb">${esc(p.button)}</span>` : ''}</div>`,

  // A small notice in the corner of the page: a round icon, the text, an optional sub line.
  toast: (p) => `<div class="piece toast"><span class="pi">${icon(p.icon || 'bag')}</span><div class="rt"><b>${esc(p.text)}</b>${p.sub ? `<span>${esc(p.sub)}</span>` : ''}</div><span class="px">${ICONS.close}</span></div>`,

  // A settings form as the app's admin draws it: `sub`, then fields { label, value, help, select, chips }.
  form: (p) => `<div class="piece pad">${head(p)}${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ''}${(p.fields || [])
    .map((f) => `<div class="fld"><div class="flab">${esc(f.label)}</div>${f.chips ? `<div class="inp chips">${f.chips.map((c) => `<span class="chip">${esc(c)}<i>${ICONS.close}</i></span>`).join('')}</div>` : `<div class="inp${f.select ? ' sel' : ''}"><span>${esc(f.value)}</span>${f.select ? '<i class="chev"></i>' : ''}</div>`}${f.help ? `<div class="sub sm">${esc(f.help)}</div>` : ''}</div>`)
    .join('')}</div>`,

  // A storefront picker ("build your bundle"): title, a rule line, a count, product tiles (`on` = picked), a button (`buttonOff` greys it).
  picker: (p, ctx) => `<div class="piece pad">${head(p)}${p.rule ? `<div class="rule">${esc(p.rule)}</div>` : ''}${p.status ? `<div class="sub">${esc(p.status)}</div>` : ''}<div class="tiles">${(p.items || [])
    .map((it) => `<div class="tile${it.on ? ' on' : ''}"><span class="tp" style="background-image:url('${ctx.imageUrl(it.image)}')"></span><b>${esc(it.title)}</b><span>${esc(it.price)}</span></div>`)
    .join('')}</div>${p.button ? `<div class="btn${p.buttonOff ? ' off' : ''}">${esc(p.button)}</div>` : ''}</div>`,

  // A choice card from the app's admin (an offer type): a round icon in its own `color`, title, text, and a tinted "fit" box.
  tile: (p) => `<div class="piece pad otile" style="--t:${esc(p.tint || '#4f46e5')}"><span class="oi">${icon(p.icon || 'layers')}</span><h3>${esc(p.title)}</h3>${p.text ? `<div class="sub">${esc(p.text)}</div>` : ''}${p.fit ? `<div class="fit">${p.fitLabel ? `<b>${esc(p.fitLabel)}</b> ` : ''}${esc(p.fit)}</div>` : ''}</div>`,

  // A notice line in the app's tint ("3 products will sell out this week").
  hint: (p) => `<div class="piece wide hint">${icon(p.icon || 'sparkle')}<span>${esc(p.text)}</span></div>`,

  // A builder conversation (BannAi's chat): `messages` ([{ me, text }]: the owner's in a sand bubble,
  // the builder's as plain text), an optional `question` card ({ step, text, options, skip, next }),
  // `meta` lines under it ([{ icon, text }], "took 1m 49s · cost 4 credits") and an `input` placeholder.
  chat: (p) => `<div class="piece pad chat">${head(p)}${(p.messages || [])
    .map((m) => `<div class="${m.me ? 'bub' : 'said'}">${esc(m.text)}</div>`)
    .join('')}${p.question ? `<div class="qcard"><span class="sub sm">${esc(p.question.step)}</span><b>${esc(p.question.text)}</b>${pills(p.question.options)}<div class="qfoot">${p.question.next ? `<span class="qn">${esc(p.question.next)}</span>` : ''}${p.question.skip ? `<span>${esc(p.question.skip)}</span>` : ''}</div></div>` : ''}${p.meta ? `<div class="cmeta">${p.meta.map(line).join('')}</div>` : ''}${p.input ? `<div class="inp cin"><span>${esc(p.input)}</span><i class="send">${ICONS.up}</i></div>` : ''}</div>`,

  // The builder's start prompt: a small `badge`, the `title` question, a `sub` line, the box with its
  // `placeholder` (or a typed `value`) and the suggestion chips (`suggestions`: [{ icon, text }]).
  prompt: (p) => `<div class="piece pad prompt">${p.badge ? `<span class="pbadge">${ICONS.sparkle}${esc(p.badge)}</span>` : ''}<h3>${esc(p.title)}</h3>${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ''}<div class="inp pbox"><span class="${p.value ? 'typed' : ''}">${esc(p.value || p.placeholder)}</span><i class="send">${ICONS.up}</i></div>${p.suggestions ? `<div class="pills">${p.suggestions.map((s) => `<span class="pill">${s.icon ? icon(s.icon) : ''}${esc(s.text)}</span>`).join('')}</div>` : ''}</div>`,
}

/** Pieces that take a whole row. */
export const WIDE = ['hint', 'bar']

export const piecesCss = `
.grid{--app:#1e3a2a;columns:2;column-gap:28px;width:100%}
.grid>div{break-inside:avoid;margin-bottom:28px}
.grid>div:last-child{margin-bottom:0}
/* A full-width card (hint, bar) spans the columns. Margins at a column break are dropped, so the card
   above it would touch it: the spanning card brings its own gap. */
.grid>div:has(.piece.wide){column-span:all}
.grid>div:has(.piece.wide):not(:first-child){margin-top:28px}
.grid.single{columns:1}
.grid>div{--app-soft:color-mix(in srgb,var(--app) 12%,#fff)}
.piece{font-family:var(--font,'Thmanyah Sans'),sans-serif;background:#fff;border:1px solid #e7e1d6;border-radius:24px;overflow:hidden;box-shadow:0 20px 50px rgba(20,39,28,.14),0 2px 6px rgba(20,39,28,.05);color:#1f2a24;font-size:23px}
.piece.wide{grid-column:1/-1}
.piece svg{width:1em;height:1em;flex:none}
.piece.pad{padding:26px 28px;display:flex;flex-direction:column;gap:16px}
.piece h3{font-size:29px;line-height:1.3;font-weight:700;margin:0}
.piece h4{font-size:24px;font-weight:700;margin:0;flex:1}
.piece .sub{font-size:21px;color:#6b7a70}
.piece .ph{display:flex;align-items:center;gap:12px}
.piece .ph-ic{display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:var(--app-soft);color:var(--app);font-size:22px;flex:none}
.piece .big{font-size:58px;line-height:1.1;font-weight:900;color:#1f2a24}
.piece .big.sm{font-size:44px}
.piece .stat-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.piece .delta{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;font-size:20px;font-weight:700;color:#2f7d4f;background:#e7f4ec;border-radius:99px;padding:4px 12px}
.piece .delta.down{color:#b4483a;background:#fbe9e6}
.piece .delta.down svg{transform:rotate(180deg)}
.piece .pills{display:flex;gap:10px;flex-wrap:wrap}
.piece .pill{border:1px solid #e7e1d6;border-radius:99px;padding:4px 14px;font-size:19px;font-weight:500;color:#4b5a50;white-space:nowrap}
.piece .pill.on{background:var(--app-soft);border-color:transparent;color:var(--app);font-weight:700}
.piece .meta{display:flex;align-items:center;gap:10px;font-size:21px;color:#6b7a70}
.piece .meta svg{font-size:23px}
.piece .meta.ok{color:var(--app);font-weight:700}
.piece .meta.star{color:#c98a2b}
.piece.rec{flex-direction:row;align-items:flex-start;gap:18px}
.piece .col{display:flex;flex-direction:column;gap:12px;min-width:0;flex:1}
.piece .avatar{width:64px;height:64px;border-radius:50%;background:var(--app-soft) center/cover;flex:none;display:grid;place-items:center;color:var(--app);font-size:30px}
.piece .thumb{width:58px;height:58px;border-radius:14px;background:#f3ecdf center/cover;flex:none;display:grid;place-items:center}
.piece .thumb.ic{background:var(--app-soft);color:var(--app);font-size:26px}
.piece .thumb.lg{width:104px;height:104px;border-radius:18px}
.piece .rows{display:flex;flex-direction:column;gap:14px}
.piece .row{display:flex;align-items:center;gap:14px}
.piece .rt{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.piece .rt b{font-size:22px;font-weight:700}
.piece .rt span{font-size:19px;color:#6b7a70}
.piece .val{font-size:22px;font-weight:700;white-space:nowrap}
.piece.prod .pic{position:relative;aspect-ratio:4/3;background:#f3ecdf center/contain no-repeat}
.piece .tagb{position:absolute;top:16px;inset-inline-start:16px;background:var(--app);color:#fff;font-size:19px;font-weight:700;border-radius:99px;padding:5px 14px}
.piece .pb{padding:22px 24px 24px;display:flex;flex-direction:column;gap:12px}
.piece .price{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.piece .price b{font-size:30px;font-weight:900}
.piece .price s{font-size:21px;color:#9aa59d}
.piece .btn{display:flex;align-items:center;justify-content:center;background:var(--app);color:#fff;border-radius:14px;padding:13px 16px;font-size:22px;font-weight:700;white-space:nowrap}
.piece .btn.ghost{background:#fff;color:var(--app);border:1.5px solid var(--app)}
.piece .bars{display:flex;align-items:flex-end;gap:14px;height:170px;border-bottom:1px solid #e7e1d6;padding-top:6px}
.piece .bar-g{flex:1;height:100%;display:flex;align-items:flex-end;justify-content:center;gap:5px}
.piece .bar-g i{display:block;width:100%;max-width:30px;border-radius:7px 7px 0 0;background:var(--app)}
.piece .bar-g i.b2,.piece .legend i.b2{background:#e8b56a}
.piece .bl{display:flex;gap:14px}
.piece .bl span{flex:1;text-align:center;font-size:17px;color:#6b7a70;white-space:nowrap}
.piece .legend{display:flex;gap:20px;font-size:19px;color:#4b5a50}
.piece .legend span{display:flex;align-items:center;gap:8px}
.piece .legend i{display:block;width:14px;height:14px;border-radius:4px;background:var(--app)}
.piece .sw{width:58px;height:34px;border-radius:99px;background:#d9d4ca;position:relative;flex:none}
.piece .sw i{position:absolute;top:4px;inset-inline-start:4px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.piece .sw.on{background:var(--app)}
.piece .sw.on i{inset-inline-start:28px}
.piece.coupon{display:flex;align-items:stretch}
.piece .cv{background:var(--app);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:22px 26px;min-width:150px;position:relative}
.piece .cv::after{content:'';position:absolute;inset-block:14px;inset-inline-end:-1px;border-inline-end:3px dashed #fff}
.piece .cv b{font-size:40px;font-weight:900;white-space:nowrap}
.piece .cv-ic{font-size:30px;opacity:.9}
.piece .cb{padding:22px 26px;display:flex;flex-direction:column;gap:10px;justify-content:center;min-width:0}
.piece .code{align-self:flex-start;border:2px dashed var(--app);color:var(--app);border-radius:10px;padding:5px 14px;font-size:21px;font-weight:700;letter-spacing:.06em;direction:ltr}
.piece.widget .wh{background:var(--app);color:#fff;display:flex;align-items:center;gap:12px;padding:20px 24px;font-size:24px}
.piece.widget .wh .ph-ic{background:rgba(255,255,255,.18);color:#fff}
.piece.widget .wb{padding:22px 24px 24px;display:flex;flex-direction:column;gap:14px}
.piece .prog{height:12px;border-radius:99px;background:var(--app-soft);overflow:hidden}
.piece .prog i{display:block;height:100%;border-radius:99px;background:var(--app)}
.piece .bun{display:flex;align-items:center;justify-content:center;gap:12px}
.piece .bi{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:18px;color:#4b5a50;text-align:center;min-width:0}
.piece .plus{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--app-soft);color:var(--app);font-size:20px;flex:none}
.piece .sws{display:flex;gap:14px;flex-wrap:wrap}
.piece .swc{width:46px;height:46px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.piece .swc.on{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--app)}
.piece.hint{display:flex;align-items:center;gap:14px;padding:18px 22px;background:var(--app-soft);border-color:transparent;font-size:22px;font-weight:500;box-shadow:0 10px 30px rgba(20,39,28,.08)}
.piece.hint svg{font-size:26px;color:var(--app)}
.piece.popup{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:34px 30px 28px}
.piece .px{position:absolute;top:18px;inset-inline-start:20px;color:#8a958d;font-size:24px;display:flex}
.piece .pi{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--app);color:#fff;font-size:30px;flex:none}
.piece.popup .code{align-self:center}
.piece.popup .btn{align-self:stretch;margin-top:4px}
.piece.sbar{display:flex;align-items:center;justify-content:center;gap:14px;padding:16px 24px;background:var(--app);border-color:transparent;color:#fff;font-size:22px;font-weight:700;border-radius:16px}
.piece.sbar svg{font-size:26px}
.piece .bc{border:2px dashed rgba(255,255,255,.75);border-radius:10px;padding:3px 12px;font-size:20px;letter-spacing:.06em;direction:ltr}
.piece .bb{background:#fff;color:var(--app);border-radius:10px;padding:5px 16px;font-size:19px;white-space:nowrap}
.piece.toast{position:relative;display:flex;align-items:center;gap:16px;padding:18px 22px;border-radius:20px}
.piece.toast .pi{width:52px;height:52px;font-size:24px}
.piece.toast .px{position:static;font-size:20px}
.piece .chk{width:28px;height:28px;border-radius:7px;border:2px solid #b9b3a7;display:grid;place-items:center;flex:none;color:#fff;font-size:20px;box-sizing:border-box}
.piece .chk.on{background:var(--app);border-color:var(--app)}
.piece .val s,.piece .tot s{font-size:19px;color:#9aa59d;font-weight:500;margin-inline-start:10px}
.piece .val.lt{font-weight:500;color:#4b5a50}
.piece .rows.boxed{gap:22px}
.piece .row.box{position:relative;border:1.5px solid #e7e1d6;border-radius:18px;padding:18px 20px}
.piece .row.box.sel{border:3px solid var(--app)}
.piece .val:has(s){display:flex;flex-direction:column;align-items:flex-end;gap:2px}
.piece .val{flex:none}
.piece .row:has(.val s) .rt{min-width:min-content}
.piece .row:has(.val s) .rt b{white-space:nowrap}
.piece .val:has(s) s{margin:0}
.piece .flag{position:absolute;top:-15px;inset-inline-end:22px;background:var(--app);color:#fff;font-size:17px;font-weight:700;border-radius:99px;padding:3px 14px;white-space:nowrap}
.piece .tot{display:flex;align-items:baseline;gap:10px;font-size:21px;color:#4b5a50}
.piece .tot b{font-size:28px;font-weight:900;color:#1f2a24}
.piece .bun.n3 .thumb.lg{width:84px;height:84px}
.piece .bun.n3{gap:8px}
.piece .swc.sq{border-radius:12px}
.piece .flab{font-size:21px;font-weight:700}
.piece .fld{display:flex;flex-direction:column;gap:8px}
.piece .inp{background:#f3ecdf;border-radius:14px;padding:12px 18px;font-size:21px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.piece .inp.sel{align-self:flex-start;min-width:60%}
.piece .chev{flex:none;width:10px;height:10px;border-right:2px solid #4b5a50;border-bottom:2px solid #4b5a50;transform:rotate(45deg);margin-top:-5px}
.piece .inp.chips{flex-wrap:wrap;justify-content:flex-start;padding:10px}
.piece .chip{background:#fff;border-radius:10px;padding:5px 10px;font-size:18px;display:flex;align-items:center;gap:8px;white-space:nowrap}
.piece .chip i{display:flex;color:#9aa59d;font-size:14px}
.piece .sub.sm{font-size:18px}
.piece .rule{font-size:23px;font-weight:700;color:var(--app)}
.piece .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.piece .tile{border:2px solid #e7e1d6;border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:4px;font-size:19px}
.piece .tile.on{border:3px solid var(--app)}
.piece .tile b{font-size:20px}
.piece .tile span:last-child{color:#6b7a70}
.piece .tp{position:relative;aspect-ratio:1;border-radius:12px;background:#f3ecdf center/contain no-repeat;margin-bottom:6px}
.piece .tp i{position:absolute;top:8px;inset-inline-start:8px;width:30px;height:30px;border-radius:50%;background:var(--app);color:#fff;display:grid;place-items:center;font-size:18px}
.piece .btn.off{background:#9aa59d}
.piece.otile{gap:12px}
.piece .oi{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;font-size:28px;color:var(--t);background:color-mix(in srgb,var(--t) 14%,#fff)}
.piece .fit{border-radius:14px;padding:12px 16px;font-size:20px;color:var(--t);background:color-mix(in srgb,var(--t) 8%,#fff)}
.piece.chat{gap:18px}
.piece .bub{align-self:flex-start;max-width:88%;background:#f3ecdf;border-radius:18px;padding:14px 20px;line-height:1.55}
.piece .said{line-height:1.6;color:#1f2a24}
.piece .qcard{border:1px solid #e7e1d6;border-radius:18px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
.piece .qcard b{font-size:24px}
.piece .qfoot{display:flex;align-items:center;justify-content:space-between;font-size:19px;color:#4b5a50}
.piece .qn{background:var(--app);color:#fff;border-radius:10px;padding:4px 16px;font-weight:700}
.piece .cmeta{display:flex;gap:22px;flex-wrap:wrap}
.piece .cmeta .meta{font-size:19px}
.piece .cin,.piece .pbox{display:flex;align-items:center;justify-content:space-between;gap:14px;color:#8a968d}
.piece .cin,.piece .pbox{background:#fff;border:1.5px solid #e7e1d6}
.piece .pbox{min-height:96px;align-items:flex-end}
.piece .pbox .typed{color:#1f2a24;align-self:flex-start}
.piece .send{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--app);color:#fff;font-size:20px;flex:none}
.piece.prompt{align-items:center;text-align:center}
.piece.prompt .pbox{width:100%;text-align:start}
.piece.prompt .pills{justify-content:center}
.piece.prompt .pill{display:inline-flex;align-items:center;gap:8px}
.piece .pbadge{display:inline-flex;align-items:center;gap:8px;font-size:18px;color:var(--app);background:var(--app-soft);border-radius:99px;padding:4px 14px}
`

/** One piece's HTML. */
export function pieceHtml(p, ctx) {
  const build = PIECES[p.type]
  if (!build) throw new Error(`unknown piece type "${p.type}" (known: ${Object.keys(PIECES).join(', ')})`)
  return build(p, ctx)
}

/** The grid of pieces. `appColor` is the app's primary color (its own UI's buttons and accents). */
export function pieces(list, { single = false, imageUrl, appColor } = {}) {
  return `<div class="grid${single ? ' single' : ''}"${appColor ? ` style="--app:${appColor}"` : ''}>${list
    .map((p) => `<div style="${WIDE.includes(p.type) ? 'column-span:all;' : ''}${p.color ? `--app:${esc(p.color)}` : ''}">${pieceHtml(p, { imageUrl })}</div>`)
    .join('')}</div>`
}

/** Every string drawn in the pieces (for the clarity review). */
const SKIP = new Set(['type', 'image', 'icon', 'colors', 'bars', 'compare', 'active', 'option', 'progress', 'on', 'down', 'pillOn', 'check', 'selected', 'boxed', 'select', 'custom', 'buttonOff', 'tint', 'color', 'me'])
export const pieceStrings = (value, key) =>
  SKIP.has(key) ? [] : typeof value === 'string' ? [value] : Array.isArray(value) ? value.flatMap((v) => pieceStrings(v)) : value && typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => pieceStrings(v, k)) : []

/** The drawn pieces a slide or ad feature shows, or null to fall back to its screenshots. */
export const drawnPieces = (item) => (item?.useScreenshots ? null : item?.pieces?.length ? item.pieces : null)
