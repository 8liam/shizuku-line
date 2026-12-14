/**
 * Flies a camera around the engine's test grid. W A S D move, arrows or Q E turn, R F look,
 * space rises, C sinks, 1 to 5 show the scare faces, ctrl+c quits.
 *
 *   node scripts/engine-demo.ts
 */
import { type Frame, matchesShortcut, runApp } from "tui"
import { GAME, INPUT, WORLD } from "../src/game.config.ts"
import type { RenderView, ScareOverlay, SpriteId } from "../src/lib/contracts.ts"
import { createFramebuffer, drawFramebuffer, renderFrame, resizeFramebuffer } from "../src/lib/engine/index.ts"
import { buildGrid, DEMO_LEGEND, DEMO_MAP } from "../src/lib/engine/test-grid.ts"

const CS = WORLD.cellSize
const SPEED = 180
const FACES: readonly SpriteId[] = ["face-woman", "face-window", "face-phone", "face-conductor", "face-caught"]
const FACE_SECONDS = 0.8

const grid = buildGrid(DEMO_MAP, DEMO_LEGEND, 0x0a0e14, 900)
const player = { x: 2.5 * CS, y: 64, z: 3.5 * CS, yaw: -90, pitch: 0 }
const scare: { face: SpriteId | null; until: number } = { face: null, until: 0 }
let now = 0
let fb = createFramebuffer(1, 1)

const sprites = [
  { sprite: "conductor", x: 8 * CS, z: 3.5 * CS, y: 0, scale: 1, alpha: 1 },
  { sprite: "tanabe", x: 6.5 * CS, z: 2.5 * CS, y: 0, scale: 1, alpha: 1 },
  { sprite: "mio", x: 14 * CS, z: 2.5 * CS, y: 0, scale: 1, alpha: 1 },
  { sprite: "strap", x: 5 * CS, z: 3 * CS, y: 84, scale: 1, alpha: 1 },
  { sprite: "lamp", x: 10 * CS, z: 3.5 * CS, y: 108, scale: 1, alpha: 1 },
  { sprite: "woman", x: 12.5 * CS, z: 8.5 * CS, y: 0, scale: 1, alpha: 1 },
  { sprite: "sora", x: 9.5 * CS, z: 7.5 * CS, y: 0, scale: 1, alpha: 1 },
  { sprite: "boot", x: 10.5 * CS, z: 6.8 * CS, y: 0, scale: 1, alpha: 1 },
] as const satisfies RenderView["sprites"]

function solidAt(x: number, z: number): boolean {
  const col = Math.floor(x / CS)
  const row = Math.floor(z / CS)
  if (col < 0 || row < 0 || col >= grid.columns || row >= grid.rows) return true
  return grid.solid[row * grid.columns + col] === 1
}

function step(frame: Frame): void {
  const dt = Math.min(0.1, frame.delta / 1000)
  const held = (...keys: string[]): number => (keys.some((key) => frame.held(key)) ? 1 : 0)
  player.yaw += (held("left", "q") - held("right", "e")) * INPUT.turnDegPerSec * dt
  player.pitch += (held("r", "up") - held("f", "down")) * INPUT.pitchDegPerSec * dt
  player.pitch = Math.max(-INPUT.maxPitchDeg, Math.min(INPUT.maxPitchDeg, player.pitch))
  player.y = Math.max(16, Math.min(WORLD.wallHeight - 8, player.y + (held("space") - held("c")) * 80 * dt))
  const yaw = (player.yaw * Math.PI) / 180
  const forward = held("w") - held("s")
  const strafe = held("d") - held("a")
  const dx = (-Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * SPEED * dt
  const dz = (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) * SPEED * dt
  if (!solidAt(player.x + dx, player.z)) player.x += dx
  if (!solidAt(player.x, player.z + dz)) player.z += dz
}

function overlay(time: number): ScareOverlay | null {
  if (scare.face === null || time > scare.until) return null
  const t = 1 - (scare.until - time) / FACE_SECONDS
  return { face: scare.face, faceScale: 0.6 + t * 0.5, flash: 0xff0000, flashAlpha: 0.2 * (1 - t), shake: 3, glitch: 0.3, card: null }
}

runApp({
  fps: GAME.fps,
  heldKeys: true,
  view(frame) {
    step(frame)
    const time = frame.time / 1000
    now = time
    fb = resizeFramebuffer(fb, frame.rect.columns, frame.rect.rows * 2)
    renderFrame(
      fb,
      {
        grid,
        eye: { x: player.x, y: player.y, z: player.z },
        yaw: player.yaw,
        pitch: player.pitch,
        time,
        sprites,
        lights: 1,
        tramMoving: true,
        rain: 0.8,
        overlay: overlay(time),
      },
      { fov: 75, dither: true, wobble: true, scanlines: false, brightness: 1 },
    )
    drawFramebuffer(frame, frame.rect, fb)
  },
  keys(key) {
    if (matchesShortcut(key, "ctrl+c")) process.exit(0)
    for (let n = 0; n < FACES.length; n++) {
      if (matchesShortcut(key, String(n + 1))) {
        scare.face = FACES[n] ?? null
        scare.until = now + FACE_SECONDS
        return true
      }
    }
    return false
  },
})
