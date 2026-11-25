import { Img, staticFile } from 'remotion'
import { colors, font } from '../theme'

// Device chrome around a real screenshot of the app. `src` is a path under
// public/ (staticFile). The image is cropped to the frame, top-aligned, so a
// tall page shows its first screen.

export const BrowserFrame = ({ src, width, url, style }) => (
  <div
    style={{
      width,
      borderRadius: width * 0.028,
      overflow: 'hidden',
      background: colors.white,
      boxShadow: '0 40px 100px rgba(10,25,16,0.35)',
      border: '2px solid rgba(251,247,240,0.25)',
      ...style,
    }}
  >
    <div
      style={{
        ...font,
        display: 'flex',
        alignItems: 'center',
        gap: width * 0.012,
        height: width * 0.05,
        padding: `0 ${width * 0.022}px`,
        background: colors.sand,
        direction: 'ltr',
      }}
    >
      {['#e8705f', '#f3b55f', '#6cbf7f'].map((c) => (
        <div key={c} style={{ width: width * 0.013, height: width * 0.013, borderRadius: '50%', background: c }} />
      ))}
      {url && (
        <div
          style={{
            marginInlineStart: width * 0.02,
            flex: 1,
            height: width * 0.03,
            borderRadius: 999,
            background: colors.white,
            color: colors.mutedInk,
            fontSize: width * 0.017,
            display: 'flex',
            alignItems: 'center',
            paddingInline: width * 0.015,
          }}
        >
          {url}
        </div>
      )}
    </div>
    <Img
      src={staticFile(src)}
      style={{ display: 'block', width, aspectRatio: '16 / 10', objectFit: 'cover', objectPosition: 'top' }}
    />
  </div>
)

export const PhoneFrame = ({ src, height, style }) => {
  const width = height * (390 / 844)
  return (
    <div
      style={{
        width: width + 28,
        height: height + 28,
        padding: 14,
        borderRadius: width * 0.16,
        background: '#0d1611',
        boxShadow: '0 40px 100px rgba(10,25,16,0.45)',
        ...style,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{ display: 'block', width, height, borderRadius: width * 0.13, objectFit: 'cover', objectPosition: 'top' }}
      />
    </div>
  )
}
