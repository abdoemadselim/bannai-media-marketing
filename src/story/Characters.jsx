// Made-up illustrated people for the story video: flat vector drawings, not based on
// anyone real. Each is a bust (head to waist); `mood` changes the face.
import { colors } from '../theme'

const SKIN = {
  owner: { skin: '#E8B894', shade: '#D9A47C' },
  shopper: { skin: '#C48B63', shade: '#B27A53' },
}

const Face = ({ kind, mood, glow }) => {
  const { skin, shade } = SKIN[kind]
  const ink = '#2A1B1B'
  return (
    <g>
      <ellipse cx="150" cy="155" rx="52" ry="58" fill={skin} />
      {glow && <ellipse cx="150" cy="155" rx="52" ry="58" fill="url(#glow)" />}
      {mood === 'tired' ? (
        <>
          <ellipse cx="130" cy="158" rx="14" ry="6" fill={shade} opacity=".55" />
          <ellipse cx="170" cy="158" rx="14" ry="6" fill={shade} opacity=".55" />
          <path d="M118 150 h24 M158 150 h24" stroke={ink} strokeWidth="5" strokeLinecap="round" />
          <path d="M120 134 q10 -6 22 0 M158 134 q12 -6 22 0" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M134 190 q16 -6 32 0" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="130" cy="150" r="5.5" fill={ink} />
          <circle cx="170" cy="150" r="5.5" fill={ink} />
          <path d="M120 135 q10 -7 22 -1 M158 134 q12 -6 22 1" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d={mood === 'happy' ? 'M128 178 Q150 202 172 178' : 'M133 184 Q150 194 167 184'} stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          {mood === 'happy' && (
            <>
              <circle cx="116" cy="172" r="8" fill="#F28B82" opacity=".35" />
              <circle cx="184" cy="172" r="8" fill="#F28B82" opacity=".35" />
            </>
          )}
        </>
      )}
    </g>
  )
}

// A store owner in a hijab and a green blazer.
const Owner = ({ mood, glow }) => (
  <g>
    <path d="M40 340 C40 262 92 236 150 236 C208 236 260 262 260 340 Z" fill={colors.heroMid} />
    <path d="M118 238 L150 292 L182 238 Z" fill={colors.cream} />
    <path d="M150 292 L132 340 M150 292 L168 340" stroke={colors.brand} strokeWidth="3" />
    <path d="M70 165 C58 236 92 254 150 254 C208 254 242 236 230 165 Z" fill="#4A3A2C" />
    <ellipse cx="150" cy="150" rx="80" ry="88" fill="#4A3A2C" />
    <Face kind="owner" mood={mood} glow={glow} />
    <path d="M100 118 C112 96 188 96 200 118 C186 108 114 108 100 118 Z" fill="#4A3A2C" />
  </g>
)

// A shopper in a copper shirt.
const Shopper = ({ mood, glow }) => (
  <g>
    <path d="M36 340 C36 262 90 238 150 238 C210 238 264 262 264 340 Z" fill={colors.copper} />
    <path d="M120 240 L150 276 L180 240 Z" fill={colors.copperSoft} />
    <rect x="135" y="198" width="30" height="50" rx="12" fill={SKIN.shopper.shade} />
    <ellipse cx="98" cy="158" rx="9" ry="14" fill={SKIN.shopper.skin} />
    <ellipse cx="202" cy="158" rx="9" ry="14" fill={SKIN.shopper.skin} />
    <Face kind="shopper" mood={mood} glow={glow} />
    <path d="M97 140 C95 90 205 90 203 140 C196 118 176 112 150 112 C124 112 104 118 97 140 Z" fill="#241A14" />
  </g>
)

/** A person, `height` px tall (the drawing is 300 wide by 340 tall). */
export const Person = ({ kind = 'owner', mood = 'calm', glow = false, height = 340 }) => (
  <svg viewBox="0 0 300 340" height={height} width={(height * 300) / 340} style={{ display: 'block', overflow: 'visible' }}>
    <defs>
      <radialGradient id="glow" cx="50%" cy="85%" r="75%">
        <stop offset="0%" stopColor="#CFE9FF" stopOpacity=".55" />
        <stop offset="100%" stopColor="#CFE9FF" stopOpacity="0" />
      </radialGradient>
    </defs>
    {kind === 'shopper' ? <Shopper mood={mood} glow={glow} /> : <Owner mood={mood} glow={glow} />}
  </svg>
)
