/** Small colour and noise helpers. Colours are 0xrrggbb. */

export function pack(r: number, g: number, b: number): number {
  const rr = r < 0 ? 0 : r > 255 ? 255 : r | 0
  const gg = g < 0 ? 0 : g > 255 ? 255 : g | 0
  const bb = b < 0 ? 0 : b > 255 ? 255 : b | 0
  return (rr << 16) | (gg << 8) | bb
}

export function red(c: number): number {
  return (c >>> 16) & 255
}

export function green(c: number): number {
  return (c >>> 8) & 255
}

export function blue(c: number): number {
  return c & 255
}

/** Linear blend from `a` to `b` by `t` in 0..1. */
export function mix(a: number, b: number, t: number): number {
  return pack(
    red(a) + (red(b) - red(a)) * t,
    green(a) + (green(b) - green(a)) * t,
    blue(a) + (blue(b) - blue(a)) * t,
  )
}

export function scale(c: number, k: number): number {
  return pack(red(c) * k, green(c) * k, blue(c) * k)
}

/** Deterministic hash of an integer to 0..1. */
export function hash1(n: number): number {
  let h = Math.imul(n | 0, 0x27d4eb2d) ^ 0x165667b1
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

/** Deterministic hash of two integers to 0..1. */
export function hash2(x: number, y: number): number {
  return hash1(Math.imul(x | 0, 0x1f1f1f1f) ^ Math.imul(y | 0, 0x5bd1e995))
}

/** Smooth value noise in 0..1, tiling every `period` units on both axes. */
export function valueNoise(x: number, y: number, period: number, seed: number): number {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const wrap = (v: number): number => ((v % period) + period) % period
  const a = hash2(wrap(x0) + seed * 977, wrap(y0))
  const b = hash2(wrap(x0 + 1) + seed * 977, wrap(y0))
  const c = hash2(wrap(x0) + seed * 977, wrap(y0 + 1))
  const d = hash2(wrap(x0 + 1) + seed * 977, wrap(y0 + 1))
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}
