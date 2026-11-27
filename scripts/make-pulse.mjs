// Writes public/audio/sfx/pulse.wav: a short low "hit" for the story video's chips.
import { writeFileSync } from 'node:fs'
const rate = 44100, secs = 0.35, n = Math.floor(rate * secs)
const data = Buffer.alloc(n * 2)
for (let i = 0; i < n; i++) {
  const t = i / rate
  const f = 62 + 40 * Math.exp(-t * 18)
  const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 11) * 0.9
  data.writeInt16LE(Math.round(v * 32767), i * 2)
}
const h = Buffer.alloc(44)
h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8)
h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22)
h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34)
h.write('data', 36); h.writeUInt32LE(data.length, 40)
writeFileSync('public/audio/sfx/pulse.wav', Buffer.concat([h, data]))
