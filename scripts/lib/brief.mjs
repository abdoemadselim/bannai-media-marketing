// The app brief (public/apps/<slug>/brief.md): the intention and solution behind the app, written
// before anything is made (.claude/skills/app-brief/SKILL.md). Every renderer refuses to run without
// it, and the copy models get it, so the copy is built on the real problem, not on the screens alone.
// An older `problem.md` (the story video's brief) counts as the brief.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const SECTIONS = ['who', 'problem', 'today', 'solution', 'not verified']

export const briefFile = (slug) => {
  const dir = join('public', 'apps', slug)
  return [join(dir, 'brief.md'), join(dir, 'problem.md')].find(existsSync) ?? join(dir, 'brief.md')
}

/** The brief's text; exits with what to do when it is missing or has no real content. */
export function requireBrief(slug) {
  const file = briefFile(slug)
  if (!existsSync(file)) {
    console.error(`${file} is missing. Write the app brief first: the intention and solution behind the app (.claude/skills/app-brief/SKILL.md).`)
    process.exit(1)
  }
  const text = readFileSync(file, 'utf8')
  const lower = text.toLowerCase()
  const missing = SECTIONS.filter((s) => !lower.includes(s))
  if (text.trim().length < 400 || missing.length > 2) {
    console.error(`${file} is too thin to build on${missing.length ? ` (no ${missing.join(', ')} section)` : ''}. Complete it (.claude/skills/app-brief/SKILL.md).`)
    process.exit(1)
  }
  return text
}
