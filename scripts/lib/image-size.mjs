import { readFileSync } from 'node:fs'

/** Width and height of a PNG or JPEG, read from its header. */
export function imageSize(file) {
  const buf = readFileSync(file)
  if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  let i = 2
  while (i < buf.length) {
    const marker = buf[i + 1]
    if (marker >= 0xc0 && marker <= 0xc3) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
    i += 2 + buf.readUInt16BE(i + 2)
  }
  throw new Error(`unreadable image: ${file}`)
}
