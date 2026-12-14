import assert from "node:assert/strict"
import { it } from "node:test"
import type { RenderView } from "../contracts.ts"
import { WORLD } from "../../game.config.ts"
import { createFramebuffer, renderFrame } from "./index.ts"
import { buildGrid, DEMO_LEGEND, DEMO_MAP } from "./test-grid.ts"

const WARMUP = 5
const FRAMES = 30
const BUDGET_MS = 15

it(`renders 160x90 in under ${BUDGET_MS} ms a frame on average`, () => {
  const cs = WORLD.cellSize
  const grid = buildGrid(DEMO_MAP, DEMO_LEGEND, 0x0a0e14, 900)
  const fb = createFramebuffer(160, 90)
  const opts = { fov: 75, dither: true, wobble: true, scanlines: true, brightness: 1.1 }
  const frame = (n: number): RenderView => ({
    grid,
    eye: { x: 10.5 * cs, y: 64 + Math.sin(n) * 8, z: 5.5 * cs },
    yaw: 180 + n * 3,
    pitch: 5,
    time: n / 30,
    sprites: [
      { sprite: "woman", x: 12.5 * cs, z: 8.5 * cs, y: 0, scale: 1, alpha: 1 },
      { sprite: "sora", x: 9.5 * cs, z: 7.5 * cs, y: 0, scale: 1, alpha: 0.7 },
      { sprite: "conductor", x: 6 * cs, z: 3.5 * cs, y: 0, scale: 1, alpha: 1 },
    ],
    lights: 0.9,
    tramMoving: true,
    rain: 1,
    overlay: null,
  })
  for (let n = 0; n < WARMUP; n++) renderFrame(fb, frame(n), opts)
  const start = performance.now()
  for (let n = 0; n < FRAMES; n++) renderFrame(fb, frame(n), opts)
  const average = (performance.now() - start) / FRAMES
  assert.ok(average < BUDGET_MS, `average ${average.toFixed(2)} ms`)
})
