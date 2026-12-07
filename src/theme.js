import { staticFile } from 'remotion'

export const colors = {
  brand: '#1e3a2a',
  brandDark: '#14271c',
  brandHover: '#2a5a3c',
  heroTop: '#4a8a64',
  heroMid: '#2f6345',
  copper: '#d98b3f',
  amber: '#f3b55f',
  copperSoft: '#f4e4d1',
  cream: '#fbf7f0',
  sand: '#f3ecdf',
  ink: '#223229',
  mutedInk: '#5b6b5e',
  white: '#FFFFFF',
}

export const FPS = 30

const weights = { Regular: 400, Medium: 500, Bold: 700, Black: 900 }
const fontFaces = Object.entries(weights)
  .map(
    ([name, weight]) =>
      `@font-face { font-family: 'Thmanyah Sans'; src: url('${staticFile(`fonts/thmanyahsans-${name}.woff2`)}') format('woff2'); font-weight: ${weight}; }`,
  )
  .join('\n')
// Tajawal, the font of app.bannai.tech itself: a listing picks it with "font": "Tajawal".
const tajawal = { Regular: 400, Medium: 500, Bold: 700, ExtraBold: 800, Black: 900 }
const tajawalFaces = Object.entries(tajawal)
  .map(([name, weight]) => `@font-face { font-family: 'Tajawal'; src: url('${staticFile(`fonts/Tajawal-${name}.ttf`)}') format('truetype'); font-weight: ${weight}; }`)
  .join('\n')

export const Fonts = () => <style>{fontFaces + '\n' + tajawalFaces}</style>

// The family comes from `--font` (set by a video from its listing's `font`), Thmanyah Sans by default.
export const font = { fontFamily: "var(--font, 'Thmanyah Sans'), sans-serif" }

export const heroBackground = `linear-gradient(180deg, ${colors.heroTop} 0%, ${colors.heroMid} 45%, ${colors.brand} 100%)`

// A direction's look (directions.json): exactly three, the green `brand`, the `cream` and the dark `night`
// (copy on the reading side). `cream` is the listing video's default, `brand` the poster's. Don't add a fourth. Drawn cards stay white on every look.
export const looks = {
  cream: {
    background: `radial-gradient(900px 700px at 18% 12%, ${colors.sand} 0%, transparent 70%), radial-gradient(900px 700px at 88% 96%, ${colors.copperSoft} 0%, transparent 70%), ${colors.cream}`,
    text: colors.ink,
    title: colors.brandDark,
    muted: colors.mutedInk,
    accent: colors.copper,
    pill: { background: colors.white, border: `1.5px solid ${colors.copperSoft}` },
    button: { background: colors.brandDark, color: colors.cream },
    ambient: false,
  },
  brand: {
    background: heroBackground,
    text: colors.cream,
    title: colors.cream,
    muted: 'rgba(251,247,240,0.85)',
    accent: colors.amber,
    pill: { background: 'rgba(251,247,240,0.12)', border: '1.5px solid rgba(251,247,240,0.25)' },
    button: { background: colors.cream, color: colors.brand },
    ambient: true,
  },
  night: {
    background: `radial-gradient(1100px 800px at 85% 0%, rgba(217,139,63,0.32) 0%, transparent 65%), radial-gradient(900px 700px at 0% 100%, rgba(74,138,100,0.35) 0%, transparent 70%), ${colors.brandDark}`,
    text: colors.cream,
    title: colors.cream,
    muted: 'rgba(251,247,240,0.78)',
    accent: colors.copper,
    pill: { background: 'rgba(217,139,63,0.16)', border: '1.5px solid rgba(217,139,63,0.45)' },
    button: { background: colors.copper, color: colors.brandDark },
    ambient: false,
    start: true,
  },
}

export const lookOf = (name, fallback = 'cream') => looks[name] || looks[fallback]
