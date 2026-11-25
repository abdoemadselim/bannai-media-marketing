// Full تشكيل and نحو for a whole Arabic voiceover script, by Claude (the local
// `claude` CLI, so no API key). All lines go in one request, so the model reads
// each in context. It may fix grammar mistakes, but a rewrite is rejected.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { tashkeelGaps, assertTashkeel } from './tashkeel.mjs'

const MODEL = process.env.TASHKEEL_MODEL || 'opus'
const MARKS = /[ً-ْٰ]/g
export const stripTashkeel = (text) => text.replace(MARKS, '')

// The share of a line's letters the model may change, for grammar fixes.
const MAX_CHANGE = 0.12

const PROMPT = `You prepare Arabic voiceover scripts for text-to-speech.
Read the whole script, then for every line:
1. نحو: make it correct فصحى. Fix grammar and spelling mistakes (إعراب, agreement, همزات, ألف التنوين) with the smallest change possible. Do not rephrase, shorten or add ideas.
2. تشكيل: add full diacritics, with the case ending (علامة الإعراب) of every word fitting its grammatical position: فتحة/ضمة/كسرة/سكون, شدّة and تنوين. Use the pause form (وقف) only on the last word before a full stop, question mark or the end of a line.
The brand name is pronounced بَنَّاي, and the app is نَمَاء بَنَّاي.
Reply with a JSON array of strings, one per input line, in the same order, and nothing else.

Script:
`

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

function check(plain, marked) {
  if (!Array.isArray(marked) || marked.length !== plain.length) throw new Error(`expected ${plain.length} lines back`)
  marked.forEach((line, i) => {
    const bare = stripTashkeel(String(line))
    if (distance(plain[i], bare) > Math.max(3, plain[i].length * MAX_CHANGE)) throw new Error(`line ${i + 1} was rewritten:\n  sent ${plain[i]}\n  got  ${bare}`)
    assertTashkeel(line, `scene ${i + 1} (${Math.round(tashkeelGaps(line).coverage * 100)}%)`)
  })
  return marked
}

function ask(plain) {
  const reply = execFileSync('claude', ['-p', '--model', MODEL, '--tools', '', '--strict-mcp-config', '--safe-mode', '--no-session-persistence'], {
    input: PROMPT + JSON.stringify(plain, null, 2),
    encoding: 'utf8',
    cwd: tmpdir(),
    timeout: 300_000,
  })
  return check(plain, JSON.parse(reply.slice(reply.indexOf('['), reply.lastIndexOf(']') + 1)))
}

/**
 * The script's lines, grammar checked and fully vocalized. Saved to `cacheFile`
 * (readable, and safe to correct by hand); the model is asked again only when the
 * script or the instructions change.
 */
export function addTashkeel(lines, cacheFile) {
  const plain = lines.map(stripTashkeel)
  const source = createHash('sha1').update(PROMPT + JSON.stringify(plain)).digest('hex')
  if (existsSync(cacheFile)) {
    const saved = JSON.parse(readFileSync(cacheFile, 'utf8'))
    if (saved.source === source) return check(plain, saved.lines)
  }
  console.log(`adding تشكيل and نحو to ${plain.length} lines with Claude (${MODEL})…`)
  let marked
  try {
    marked = ask(plain)
  } catch (error) {
    console.warn(`retrying once: ${error.message}`)
    marked = ask(plain)
  }
  marked.forEach((line, i) => {
    if (stripTashkeel(line) !== plain[i]) console.log(`grammar fix, line ${i + 1}:\n  was ${plain[i]}\n  now ${stripTashkeel(line)}`)
  })
  writeFileSync(cacheFile, JSON.stringify({ source, lines: marked }, null, 2))
  console.log(`saved ${cacheFile}\n${marked.join('\n')}`)
  return marked
}
