import type { Framebuffer, RenderOptions, RenderView } from "../contracts.ts"
import { WORLD } from "../../game.config.ts"
import { blue, green, red } from "./color.ts"
import { castRay, createCamera, createRayHit, makeCamera } from "./camera.ts"
import { applyOverlay, applyPost } from "./effects.ts"
import { CAMERA, LIGHT, POST, TEXTURE } from "./engine.config.ts"
import { drawRain } from "./rain.ts"
import { SPRITES } from "./sprites.ts"
import { atlas, TEXTURE_INDEX, TEXTURE_SIZE, updateAnimatedTextures } from "./textures.ts"

const TW = TEXTURE.width
const TH = TEXTURE.height
const U_MASK = TW - 1
const V_MASK = TH - 1
const SKY = TEXTURE_INDEX.sky
const VOID = TEXTURE_INDEX.void
const TAU = Math.PI * 2

const camera = createCamera()
const hit = createRayHit()

// Per-frame tables, grown to the framebuffer and reused.
let columnDepth = new Float32Array(0)
let columnHeading = new Float32Array(0)
let wobbleV = new Float32Array(0)
let rowDistance = new Float32Array(0)
let rowLit = new Float32Array(0)
let rowFog = new Float32Array(0)
let wobbleU = new Float32Array(0)
let spriteOrder = new Int32Array(0)
let spriteDepth = new Float32Array(0)

function ensureTables(width: number, height: number, sprites: number): void {
  if (columnDepth.length !== width) {
    columnDepth = new Float32Array(width)
    columnHeading = new Float32Array(width)
    wobbleV = new Float32Array(width)
  }
  if (rowDistance.length !== height) {
    rowDistance = new Float32Array(height)
    rowLit = new Float32Array(height)
    rowFog = new Float32Array(height)
    wobbleU = new Float32Array(height)
  }
  if (spriteOrder.length < sprites) {
    spriteOrder = new Int32Array(sprites * 2)
    spriteDepth = new Float32Array(sprites * 2)
  }
}

/** Fog share at `depth`: eases in fast, full at fogFar. */
function fogAt(depth: number, fogFar: number): number {
  const t = depth >= fogFar ? 1 : depth / fogFar
  return t * (2 - t)
}

/** Light reaching `depth` before fog: ambient plus a near boost, times the level's lights. */
function litAt(depth: number, lights: number): number {
  const d = depth / LIGHT.falloff
  return lights * (LIGHT.ambient + (1 - LIGHT.ambient) / (1 + d * d))
}

/**
 * Draws `view` into `fb`: walls, floors, ceilings and sky, sprites, rain, the scare overlay, then
 * the PS2 post pass. Allocates nothing per pixel.
 */
export function renderFrame(fb: Framebuffer, view: RenderView, opts: RenderOptions): void {
  const { width: w, height: h } = fb
  ensureTables(w, h, view.sprites.length)
  updateAnimatedTextures(view.time, view.tramMoving, view.rain)
  makeCamera(view.yaw, view.pitch, opts.fov, w, h, camera)
  drawWorld(fb, view, opts)
  drawSprites(fb, view)
  drawRain(fb, view, camera)
  applyOverlay(fb, view.overlay, view.time)
  applyPost(fb, opts)
}

function drawWorld(fb: Framebuffer, view: RenderView, opts: RenderOptions): void {
  const { width: w, height: h, pixels, depth: depthBuffer } = fb
  const { grid } = view
  const cs = WORLD.cellSize
  const wallH = WORLD.wallHeight
  const eyeX = view.eye.x
  const eyeZ = view.eye.z
  const eyeY = Math.min(wallH - 1, Math.max(1, view.eye.y))
  const px = eyeX / cs
  const pz = eyeZ / cs
  const { focal, horizon, forwardX, forwardZ, rightX, rightZ, tanHalf } = camera
  const lights = Math.max(0, view.lights)
  const fogFar = Math.max(1, grid.fogFar)
  const fogR = red(grid.fog) * lights
  const fogG = green(grid.fog) * lights
  const fogB = blue(grid.fog) * lights
  const columns = grid.columns
  const rows = grid.rows
  const yawRad = (view.yaw * Math.PI) / 180

  const wobbleAmount = opts.wobble ? POST.wobbleTexels : 0
  const phase = view.time * POST.wobbleSpeed
  for (let y = 0; y < h; y++) {
    const dy = y + 0.5 - horizon
    let distance: number = CAMERA.maxPlaneDistance
    if (dy > 0) distance = Math.min(distance, (eyeY * focal) / dy)
    else if (dy < 0) distance = Math.min(distance, ((wallH - eyeY) * focal) / -dy)
    rowDistance[y] = distance
    const fog = fogAt(distance, fogFar)
    rowFog[y] = lights * fog
    rowLit[y] = litAt(distance, lights) * (1 - fog) * (dy < 0 ? LIGHT.sideShade : 1)
    wobbleU[y] = Math.sin(y * POST.wobbleRowFrequency + phase) * wobbleAmount
  }

  for (let x = 0; x < w; x++) {
    const camX = ((2 * (x + 0.5)) / w - 1) * tanHalf
    const dirX = forwardX + rightX * camX
    const dirZ = forwardZ + rightZ * camX
    wobbleV[x] = Math.cos(x * POST.wobbleColumnFrequency + phase * 0.8) * wobbleAmount
    columnHeading[x] = yawRad - Math.atan(camX)
    castRay(grid, px, pz, dirX, dirZ, VOID, hit)
    const wallDepth = Math.max(0.001, hit.distance * cs)
    columnDepth[x] = wallDepth
    const top = horizon - ((wallH - eyeY) * focal) / wallDepth
    const bottom = horizon + (eyeY * focal) / wallDepth
    const wallFog = fogAt(wallDepth, fogFar)
    const wallA = litAt(wallDepth, lights) * (1 - wallFog) * (hit.side === 1 ? LIGHT.sideShade : 1)
    const wallB = lights * wallFog
    const wallBase = hit.texture * TEXTURE_SIZE
    const wallU = hit.u * TW
    const vPerPixel = TH / Math.max(0.0001, bottom - top)
    const skyS = ((((columnHeading[x] ?? 0) / TAU) * TEXTURE.skyRepeat) % 1 + 1) % 1
    const skyColumn = Math.floor(skyS * TW) & U_MASK
    const wobV = wobbleV[x] ?? 0

    for (let y = 0; y < h; y++) {
      const py = y + 0.5
      const at = y * w + x
      let c: number
      let a: number
      let b: number
      let z: number
      if (py >= top && py < bottom) {
        const v = (py - top) * vPerPixel + wobV
        const u = wallU + (wobbleU[y] ?? 0)
        c = atlas[wallBase + ((v | 0) & V_MASK) * TW + ((u | 0) & U_MASK)] ?? 0
        a = wallA
        b = wallB
        z = wallDepth
      } else {
        const distance = rowDistance[y] ?? CAMERA.maxPlaneDistance
        const wx = eyeX + dirX * distance
        const wz = eyeZ + dirZ * distance
        const cellX = Math.floor(wx / cs)
        const cellZ = Math.floor(wz / cs)
        const ceiling = py < top
        let texture = VOID
        if (cellX >= 0 && cellZ >= 0 && cellX < columns && cellZ < rows) {
          const cell = cellZ * columns + cellX
          texture = (ceiling ? grid.ceiling[cell] : grid.floor[cell]) ?? VOID
        }
        if (ceiling && texture === SKY) {
          const elevation = (horizon - py) / focal
          const t = 1 - Math.min(1, elevation * 1.4)
          c = atlas[SKY * TEXTURE_SIZE + Math.floor(t * V_MASK) * TW + skyColumn] ?? 0
          a = lights * (1 - LIGHT.skyFog)
          b = lights * LIGHT.skyFog
          z = Infinity
        } else {
          const u = (wx / cs - cellX) * TW + (wobbleU[y] ?? 0)
          const v = (wz / cs - cellZ) * TH + wobV
          c = atlas[texture * TEXTURE_SIZE + ((v | 0) & V_MASK) * TW + ((u | 0) & U_MASK)] ?? 0
          a = rowLit[y] ?? 0
          b = rowFog[y] ?? 0
          z = distance
        }
      }
      let r = ((c >>> 16) & 255) * a + fogR * b
      let g = ((c >>> 8) & 255) * a + fogG * b
      let bl = (c & 255) * a + fogB * b
      if (r > 255) r = 255
      if (g > 255) g = 255
      if (bl > 255) bl = 255
      pixels[at] = (r << 16) | (g << 8) | bl
      depthBuffer[at] = z
    }
  }
}

function drawSprites(fb: Framebuffer, view: RenderView): void {
  const { width: w, height: h, pixels, depth: depthBuffer } = fb
  const { focal, horizon, forwardX, forwardZ, rightX, rightZ } = camera
  const eyeX = view.eye.x
  const eyeZ = view.eye.z
  const eyeY = view.eye.y
  const lights = Math.max(0, view.lights)
  const fogFar = Math.max(1, view.grid.fogFar)
  const fogR = red(view.grid.fog)
  const fogG = green(view.grid.fog)
  const fogB = blue(view.grid.fog)

  let count = 0
  for (let i = 0; i < view.sprites.length; i++) {
    const sprite = view.sprites[i]
    if (sprite === undefined || sprite.alpha <= 0 || sprite.scale <= 0) continue
    const d = (sprite.x - eyeX) * forwardX + (sprite.z - eyeZ) * forwardZ
    if (d < CAMERA.nearPlane) continue
    // Insertion sort, far to near.
    let slot = count
    while (slot > 0 && (spriteDepth[slot - 1] ?? 0) < d) {
      spriteDepth[slot] = spriteDepth[slot - 1] ?? 0
      spriteOrder[slot] = spriteOrder[slot - 1] ?? 0
      slot--
    }
    spriteDepth[slot] = d
    spriteOrder[slot] = i
    count++
  }

  for (let n = 0; n < count; n++) {
    const sprite = view.sprites[spriteOrder[n] ?? 0]
    if (sprite === undefined) continue
    const depth = spriteDepth[n] ?? 0
    const art = SPRITES[sprite.sprite]
    const lateral = (sprite.x - eyeX) * rightX + (sprite.z - eyeZ) * rightZ
    const k = focal / depth
    const worldH = art.worldHeight * sprite.scale
    const pw = ((worldH * art.width) / art.height) * k
    const ph = worldH * k
    const left = w / 2 + lateral * k - pw / 2
    const top = horizon - (sprite.y + worldH - eyeY) * k
    const x0 = Math.max(0, Math.ceil(left - 0.5))
    const x1 = Math.min(w - 1, Math.floor(left + pw - 0.5))
    const y0 = Math.max(0, Math.ceil(top - 0.5))
    const y1 = Math.min(h - 1, Math.floor(top + ph - 0.5))
    if (x0 > x1 || y0 > y1) continue
    const fog = fogAt(depth, fogFar)
    const litA = litAt(depth, lights) * (1 - fog)
    const glowA = (1 - fog) * Math.min(1, lights * 4)
    const fogK = lights * fog
    const alpha = Math.min(1, sprite.alpha)
    for (let x = x0; x <= x1; x++) {
      if (depth >= (columnDepth[x] ?? 0)) continue
      const tx = Math.min(art.width - 1, Math.floor(((x + 0.5 - left) / pw) * art.width))
      for (let y = y0; y <= y1; y++) {
        const ty = Math.min(art.height - 1, Math.floor(((y + 0.5 - top) / ph) * art.height))
        const texel = ty * art.width + tx
        const m = art.mask[texel] ?? 0
        if (m === 0) continue
        const c = art.pixels[texel] ?? 0
        const a = m === 2 ? glowA : litA
        let r = ((c >>> 16) & 255) * a + fogR * fogK
        let g = ((c >>> 8) & 255) * a + fogG * fogK
        let b = (c & 255) * a + fogB * fogK
        const at = y * w + x
        if (alpha < 1) {
          const under = pixels[at] ?? 0
          r = ((under >>> 16) & 255) + (r - ((under >>> 16) & 255)) * alpha
          g = ((under >>> 8) & 255) + (g - ((under >>> 8) & 255)) * alpha
          b = (under & 255) + (b - (under & 255)) * alpha
        } else {
          depthBuffer[at] = depth
        }
        pixels[at] = ((r > 255 ? 255 : r) << 16) | ((g > 255 ? 255 : g) << 8) | (b > 255 ? 255 : b)
      }
    }
  }
}
