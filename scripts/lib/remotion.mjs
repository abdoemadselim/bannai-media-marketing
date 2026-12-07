// Runs the Remotion CLI quietly: its bundling, "Copying public dir" and frame progress lines are
// kept out of the log (they'd fill Claude's context on every poster and video). Prints one line per
// finished file; on failure the error carries the last part of Remotion's output.
// REMOTION_VERBOSE=1 streams everything, as before.
import { spawnSync } from 'node:child_process'

export function remotion(args) {
  if (process.env.REMOTION_VERBOSE) {
    const run = spawnSync('npx', ['remotion', ...args], { stdio: 'inherit' })
    if (run.status !== 0) throw new Error(`remotion ${args[0]} failed (exit ${run.status})`)
    return
  }
  const run = spawnSync('npx', ['remotion', ...args, '--log=error'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
  const output = `${run.stdout || ''}${run.stderr || ''}`
  if (run.status !== 0) {
    const tail = output.split('\n').filter((line) => !/^(Bundling|Copying public dir|Rendered|Encoded|Stitched)\b/.test(line)).join('\n').trim().slice(-3000)
    throw new Error(`remotion ${args[0]} ${args[2] ?? ''} failed (exit ${run.status}):\n${tail || run.error?.message || ''}`)
  }
  const target = args.find((a, i) => i > 1 && !a.startsWith('--') && /\.(png|jpe?g|mp4|webm|mov)$/.test(a))
  if (target) console.log(`rendered ${target}`)
}
