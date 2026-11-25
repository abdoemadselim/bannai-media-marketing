// One question to a Claude model through the local `claude` CLI (no API key),
// with no tools or project settings, answered in JSON.
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'

export function askClaude(model, prompt) {
  const reply = execFileSync('claude', ['-p', '--model', model, '--tools', '', '--strict-mcp-config', '--safe-mode', '--no-session-persistence'], {
    input: prompt,
    encoding: 'utf8',
    cwd: tmpdir(),
    timeout: 300_000,
  })
  return JSON.parse(reply.slice(reply.indexOf('['), reply.lastIndexOf(']') + 1))
}
