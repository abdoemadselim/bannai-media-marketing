// A fixer agent through the local `claude` CLI: it reads what it needs, edits only the files it's
// given, and replies with a JSON list of what it changed. Every run is appended to
// public/apps/<slug>/fixes.json, so the person can see what was changed for them.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const FIX_MODEL = process.env.FIX_MODEL || 'opus'

/**
 * `editable`: repo-relative files the agent may edit. `log`: { dir, what, problems } for fixes.json.
 * Returns `[{ file, change } | { left, why }]`.
 */
export function runFixer({ prompt, editable, log }) {
  const allowed = ['Read', 'Glob', 'Grep', ...editable.map((f) => `Edit(/${resolve(f)})`)]
  // A fixer that can't run (usage limit, timeout) never stops the run: it's logged and the work goes on unfixed.
  let reply
  try {
    reply = runClaude()
  } catch (error) {
    const why = String(error.stdout || error.message).trim().slice(-500)
    console.warn(`the fixer agent couldn't run, keeping things as they are: ${why}`)
    return [{ left: 'everything flagged in this round', why }]
  }
  function runClaude() { return execFileSync(
    'claude',
    ['-p', '--model', FIX_MODEL, '--tools', 'Read,Glob,Grep,Edit', '--allowedTools', ...allowed, '--strict-mcp-config', '--safe-mode', '--no-session-persistence'],
    {
      input: `${prompt}\n\nYou may edit ONLY these files (keep JSON valid):\n${editable.map((f) => `- ${f}`).join('\n')}\n\nWhen done, reply with a JSON array only, one object per change or problem left:\n{"file": "<file you edited>", "change": "<what you changed and which problem it fixes>"} or {"left": "<the problem>", "why": "<why it can't be fixed here>"}`,
      encoding: 'utf8',
      cwd: process.cwd(),
      timeout: 1_800_000,
    },
  ) }
  let changes
  try {
    changes = JSON.parse(reply.slice(reply.indexOf('['), reply.lastIndexOf(']') + 1))
  } catch {
    changes = [{ change: reply.trim().slice(-2000) }]
  }
  for (const c of changes) console.log(c.left ? `  left: ${c.left} (${c.why})` : `  ${c.file ?? ''}: ${c.change}`)
  if (log) {
    const file = join(log.dir, 'fixes.json')
    const all = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
    all.push({ at: new Date().toISOString(), what: log.what, problems: log.problems, changes })
    writeFileSync(file, JSON.stringify(all, null, 2))
  }
  return changes
}
