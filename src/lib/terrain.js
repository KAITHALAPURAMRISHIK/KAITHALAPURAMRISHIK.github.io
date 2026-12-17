const HASH_X = 374761393
const HASH_Y = 668265263
const HASH_Z = 1274126177
const UINT_MAX = 4294967295
const OCTAVES = [
  { freq: 1, time: 1, weight: 0.6 },
  { freq: 2.1, time: 1.3, weight: 0.28 },
  { freq: 4.3, time: 1, weight: 0.12 }
]

const hash = (x, y, z) => {
  let h = (Math.imul(x, HASH_X) + Math.imul(y, HASH_Y) + Math.imul(z, HASH_Z)) | 0
  h = Math.imul(h ^ (h >>> 13), HASH_Z)
  return ((h ^ (h >>> 16)) >>> 0) / UINT_MAX
}

const fade = t => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t

const noise3 = (x, y, z) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const u = fade(x - xi)
  const v = fade(y - yi)
  const w = fade(z - zi)
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz)
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w
  )
}

export const terrain = (x, y, t) =>
  OCTAVES.reduce((sum, o) => sum + noise3(x * o.freq, y * o.freq, t * o.time) * o.weight, 0)

const SEGMENTS = {
  1: [['l', 'b']], 14: [['l', 'b']],
  2: [['b', 'r']], 13: [['b', 'r']],
  3: [['l', 'r']], 12: [['l', 'r']],
  4: [['t', 'r']], 11: [['t', 'r']],
  6: [['t', 'b']], 9: [['t', 'b']],
  7: [['l', 't']], 8: [['l', 't']],
  5: [['l', 't'], ['b', 'r']],
  10: [['t', 'r'], ['l', 'b']]
}

export const drawContours = (ctx, field, cols, rows, cell, levels, style) => {
  const { levelCount, minLevel, levelSpan, indexEvery, thin, thick, thinWidth, thickWidth } = levels
  for (let k = 1; k < levelCount; k++) {
    const lv = minLevel + (k / levelCount) * levelSpan
    const major = k % indexEvery === 0
    ctx.beginPath()
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = field[j * cols + i]
        const b = field[j * cols + i + 1]
        const c = field[(j + 1) * cols + i + 1]
        const d = field[(j + 1) * cols + i]
        const code = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0)
        const segs = SEGMENTS[code]
        if (!segs) continue
        const x = i * cell
        const y = j * cell
        const pts = {
          t: [x + cell * (lv - a) / (b - a), y],
          r: [x + cell, y + cell * (lv - b) / (c - b)],
          b: [x + cell * (lv - d) / (c - d), y + cell],
          l: [x, y + cell * (lv - a) / (d - a)]
        }
        for (const [p, q] of segs) {
          ctx.moveTo(pts[p][0], pts[p][1])
          ctx.lineTo(pts[q][0], pts[q][1])
        }
      }
    }
    ctx.strokeStyle = major ? style.thick : style.thin
    ctx.lineWidth = major ? thickWidth : thinWidth
    ctx.stroke()
  }
}
