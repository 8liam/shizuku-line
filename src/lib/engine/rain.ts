import type { Framebuffer, RenderView } from "../contracts.ts"
import { WORLD } from "../../game.config.ts"
import { blue, green, hash1, red } from "./color.ts"
import { RAIN } from "./engine.config.ts"
import type { Camera } from "./engine.types.ts"
import { TEXTURE_INDEX } from "./textures.ts"

const DEG = Math.PI / 180
const FIELDS = 5
/** Per drop: screen x 0..1, phase 0..1, speed, depth 0..1, unused jitter. Built once. */
const drops = new Float32Array(RAIN.maxDrops * FIELDS)
for (let i = 0; i < RAIN.maxDrops; i++) {
  drops[i * FIELDS] = hash1(i * 11 + 1)
  drops[i * FIELDS + 1] = hash1(i * 11 + 2)
  drops[i * FIELDS + 2] = RAIN.minSpeed + (RAIN.maxSpeed - RAIN.minSpeed) * hash1(i * 11 + 3)
  drops[i * FIELDS + 3] = hash1(i * 11 + 4)
  drops[i * FIELDS + 4] = hash1(i * 11 + 5)
}

/** True when the eye stands under the sky. */
export function isOutdoors(view: RenderView): boolean {
  const { grid, eye } = view
  const col = Math.floor(eye.x / WORLD.cellSize)
  const row = Math.floor(eye.z / WORLD.cellSize)
  if (col < 0 || row < 0 || col >= grid.columns || row >= grid.rows) return false
  return grid.ceiling[row * grid.columns + col] === TEXTURE_INDEX.sky
}

/** Falling streaks over the scene, hidden behind geometry nearer than each drop. */
export function drawRain(fb: Framebuffer, view: RenderView, camera: Camera): void {
  if (view.rain <= 0 || view.lights <= 0 || !isOutdoors(view)) return
  const { width: w, height: h, pixels, depth } = fb
  const count = Math.floor(RAIN.maxDrops * Math.min(1, view.rain))
  const shift = view.yaw * DEG * camera.focal + view.time * RAIN.wind
  const light = Math.min(1, view.lights)
  const rr = red(RAIN.colour) * light
  const rg = green(RAIN.colour) * light
  const rb = blue(RAIN.colour) * light
  const fall = h * 1.3
  for (let i = 0; i < count; i++) {
    const base = i * FIELDS
    const sx = drops[base] ?? 0
    const phase = drops[base + 1] ?? 0
    const speed = drops[base + 2] ?? 1
    const near = drops[base + 3] ?? 0
    const z = RAIN.nearDepth + (RAIN.farDepth - RAIN.nearDepth) * near
    const x = Math.floor((((sx * w + shift * (1.2 - near)) % w) + w) % w)
    const y0 = Math.floor((((phase + view.time * speed) * h) % fall) - h * 0.15)
    const length = 1 + Math.round((1 - near) * (RAIN.maxLength - 1))
    const k = RAIN.strength * (1 - near * 0.6)
    for (let step = 0; step < length; step++) {
      const y = y0 + step
      if (y < 0 || y >= h) continue
      const at = y * w + x
      if ((depth[at] ?? 0) < z) continue
      const c = pixels[at] ?? 0
      const r = red(c)
      const g = green(c)
      const b = blue(c)
      pixels[at] = ((r + (rr - r) * k) << 16) | ((g + (rg - g) * k) << 8) | (b + (rb - b) * k)
    }
  }
}
