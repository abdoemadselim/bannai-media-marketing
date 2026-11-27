// One question to a Claude model through the local `claude` CLI (no API key),
// with no project settings, answered in JSON. No tools by default; `tools`
// (e.g. 'Read') and `dirs` let a reviewer open files, such as rendered images.
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'

export function askClaude(model, prompt, { tools = '', dirs = [], timeout = 300_000 } = {}) {
  const args = ['-p', '--model', model, '--tools', tools, '--strict-mcp-config', '--safe-mode', '--no-session-persistence']
  if (tools) args.push('--allowedTools', tools)
  for (const dir of dirs) args.push('--add-dir', dir)
  const reply = execFileSync('claude', args, { input: prompt, encoding: 'utf8', cwd: tmpdir(), timeout })
  return JSON.parse(reply.slice(reply.indexOf('['), reply.lastIndexOf(']') + 1))
}
