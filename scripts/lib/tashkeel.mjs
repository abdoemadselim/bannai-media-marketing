// Arabic voiceover must be fully vocalized (full تشكيل) before it goes to
// ElevenLabs, or the voice guesses the vowels and mispronounces words.
// "Full" here: every Arabic word carries diacritics, and nearly every letter
// that takes a vowel has one. Long-vowel letters (ا و ى and a madd ي), the
// hamza seats' own marks and the lam of a sun-letter ال may stay bare.

const DIACRITIC = /[ً-ْٰ]/
const LETTER = /[ء-ي]/
// Letters that often carry no mark of their own in correct full تشكيل.
const MAY_BE_BARE = new Set(['ا', 'آ', 'ى', 'و', 'ي', 'ة', 'ء', 'ل'])

/** Words (and the share of letters) missing تشكيل in `text`. */
export function tashkeelGaps(text) {
  const words = text.split(/[^ء-ْٰ]+/).filter((w) => [...w].some((c) => LETTER.test(c)))
  const bareWords = []
  let letters = 0
  let marked = 0
  for (const word of words) {
    const chars = [...word]
    let wordMarked = 0
    for (let i = 0; i < chars.length; i++) {
      if (!LETTER.test(chars[i])) continue
      const hasMark = DIACRITIC.test(chars[i + 1] ?? '') || DIACRITIC.test(chars[i + 2] ?? '')
      if (hasMark) wordMarked++
      if (MAY_BE_BARE.has(chars[i])) continue
      letters++
      if (hasMark) marked++
    }
    if (wordMarked === 0) bareWords.push(word)
  }
  return { bareWords, coverage: letters ? marked / letters : 1 }
}

/** Throws unless `text` (Arabic) is fully vocalized. Non-Arabic text passes. */
export function assertTashkeel(text, where = '') {
  const { bareWords, coverage } = tashkeelGaps(text)
  if (bareWords.length || coverage < 0.85) {
    throw new Error(
      `Arabic voiceover needs full تشكيل before ElevenLabs${where ? ` (${where})` : ''}: ` +
        `${Math.round(coverage * 100)}% of letters marked` +
        (bareWords.length ? `, words with none: ${bareWords.join('، ')}` : '') +
        `\n  "${text}"`,
    )
  }
}
