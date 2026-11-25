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

export const Fonts = () => <style>{fontFaces}</style>

export const font = { fontFamily: "'Thmanyah Sans', sans-serif" }

export const heroBackground = `linear-gradient(180deg, ${colors.heroTop} 0%, ${colors.heroMid} 45%, ${colors.brand} 100%)`
