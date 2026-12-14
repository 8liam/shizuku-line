import { FLICKER } from "./world.config.ts"

function hash(n: number): number {
  const s = Math.sin(n * FLICKER.hashScale) * FLICKER.hashGain
  return s - Math.floor(s)
}

/** Light multiplier 0..1 for a flickering bulb at time `t`. Deterministic. */
export function flickerAt(t: number): number {
  const position = t * FLICKER.rate
  const n = Math.floor(position)
  const sample = hash(n)
  if (sample > FLICKER.blackoutAbove) return FLICKER.blackoutLevel
  const f = position - n
  const smooth = f * f * (3 - 2 * f)
  const v = sample + (hash(n + 1) - sample) * smooth
  return 1 - FLICKER.depth * v * v
}
