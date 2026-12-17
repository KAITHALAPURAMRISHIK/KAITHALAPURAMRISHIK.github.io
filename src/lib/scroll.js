export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const seg = (p, a, b) => clamp((p - a) / (b - a))
export const lerp = (a, b, t) => a + (b - a) * t
export const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const easeOut = t => 1 - (1 - t) ** 3

export const seeded = start => {
  const MOD = 2147483647
  const MUL = 16807
  let s = start
  return () => {
    s = (s * MUL) % MOD
    return (s - 1) / (MOD - 1)
  }
}
