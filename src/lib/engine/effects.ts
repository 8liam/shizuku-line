import type { Framebuffer, RenderOptions, ScareOverlay } from "../contracts.ts"
import { blue, green, hash1, hash2, red } from "./color.ts"
import { OVERLAY, POST } from "./engine.config.ts"
import { SPRITES } from "./sprites.ts"

let scratch = new Uint32Array(0)

function ensureScratch(size: number): Uint32Array {
  if (scratch.length < size) scratch = new Uint32Array(size)
  return scratch
}

function darken(pixels: Uint32Array, k: number): void {
  for (let i = 0; i < pixels.length; i++) {
    const c = pixels[i] ?? 0
    pixels[i] = ((red(c) * k) << 16) | ((green(c) * k) << 8) | (blue(c) * k)
  }
}

function drawFace(fb: Framebuffer, overlay: ScareOverlay): void {
  if (overlay.face === null || overlay.faceScale <= 0) return
  const art = SPRITES[overlay.face]
  const scale = Math.min(1, overlay.faceScale)
  darken(fb.pixels, 1 - (1 - OVERLAY.faceBackdrop) * scale)
  const size = Math.max(1, Math.round(fb.height * scale))
  const sizeX = Math.round((size * art.width) / art.height)
  const left = Math.floor((fb.width - sizeX) / 2)
  const top = Math.floor((fb.height - size) / 2)
  for (let y = Math.max(0, top); y < Math.min(fb.height, top + size); y++) {
    const ty = Math.floor(((y - top) * art.height) / size)
    for (let x = Math.max(0, left); x < Math.min(fb.width, left + sizeX); x++) {
      const tx = Math.floor(((x - left) * art.width) / sizeX)
      const at = ty * art.width + tx
      if ((art.mask[at] ?? 0) === 0) continue
      fb.pixels[y * fb.width + x] = art.pixels[at] ?? 0
      fb.depth[y * fb.width + x] = 0
    }
  }
}

function glitch(fb: Framebuffer, amount: number, seed: number): void {
  const { width: w, height: h, pixels } = fb
  const row = ensureScratch(w)
  const maxShift = amount * OVERLAY.glitchShift * w
  for (let y = 0; y < h; y++) {
    if (hash2(seed, y) >= amount * OVERLAY.glitchRowChance) continue
    const shift = Math.round((hash2(seed + 1, y) - 0.5) * 2 * maxShift)
    const start = y * w
    for (let x = 0; x < w; x++) row[x] = pixels[start + x] ?? 0
    for (let x = 0; x < w; x++) pixels[start + x] = row[(((x - shift) % w) + w) % w] ?? 0
  }
  const chance = amount * OVERLAY.glitchNoiseChance
  for (let i = 0; i < pixels.length; i++) {
    if (hash2(seed + 7, i) >= chance) continue
    const c = pixels[i] ?? 0
    pixels[i] = (blue(c) << 16) | (red(c) << 8) | green(c)
  }
}

function flash(pixels: Uint32Array, colour: number, alpha: number): void {
  const k = Math.max(0, Math.min(1, alpha))
  const fr = red(colour)
  const fg = green(colour)
  const fbl = blue(colour)
  for (let i = 0; i < pixels.length; i++) {
    const c = pixels[i] ?? 0
    const r = red(c)
    const g = green(c)
    const b = blue(c)
    pixels[i] = ((r + (fr - r) * k) << 16) | ((g + (fg - g) * k) << 8) | (b + (fbl - b) * k)
  }
}

function shake(fb: Framebuffer, amount: number, seed: number): void {
  const dx = Math.round((hash1(seed * 2) - 0.5) * 2 * amount)
  const dy = Math.round((hash1(seed * 2 + 1) - 0.5) * 2 * amount)
  if (dx === 0 && dy === 0) return
  const { width: w, height: h, pixels } = fb
  const copy = ensureScratch(pixels.length)
  copy.set(pixels)
  for (let y = 0; y < h; y++) {
    const sy = Math.min(h - 1, Math.max(0, y - dy))
    for (let x = 0; x < w; x++) {
      const sx = Math.min(w - 1, Math.max(0, x - dx))
      pixels[y * w + x] = copy[sy * w + sx] ?? 0
    }
  }
}

/** Draws a scare overlay on top of the scene. A coward-mode card only darkens. */
export function applyOverlay(fb: Framebuffer, overlay: ScareOverlay | null, time: number): void {
  if (overlay === null) return
  if (overlay.card !== null) {
    darken(fb.pixels, OVERLAY.cardDarken)
    return
  }
  const seed = Math.floor(time * OVERLAY.jitterRate)
  drawFace(fb, overlay)
  if (overlay.glitch > 0) glitch(fb, Math.min(1, overlay.glitch), seed)
  if (overlay.flash !== null && overlay.flashAlpha > 0) flash(fb.pixels, overlay.flash, overlay.flashAlpha)
  if (overlay.shake > 0) shake(fb, overlay.shake, seed)
}

/** Scanlines, brightness and ordered dither in one pass. */
export function applyPost(fb: Framebuffer, opts: RenderOptions): void {
  const brightness = opts.brightness
  if (!opts.dither && !opts.scanlines && brightness === 1) return
  const { width: w, height: h, pixels } = fb
  for (let y = 0; y < h; y++) {
    const k = brightness * (opts.scanlines && (y & 1) === 1 ? POST.scanline : 1)
    const bayerRow = (y & 3) * 4
    for (let x = 0; x < w; x++) {
      const at = y * w + x
      const c = pixels[at] ?? 0
      let r = red(c) * k
      let g = green(c) * k
      let b = blue(c) * k
      if (opts.dither) {
        const offset = POST.bayer[bayerRow + (x & 3)] ?? 0
        r = Math.min(255, r + offset) & 0xf0
        g = Math.min(255, g + offset) & 0xf0
        b = Math.min(255, b + offset) & 0xf0
        r |= r >> 4
        g |= g >> 4
        b |= b >> 4
      } else {
        r = r > 255 ? 255 : r
        g = g > 255 ? 255 : g
        b = b > 255 ? 255 : b
      }
      pixels[at] = (r << 16) | (g << 8) | b
    }
  }
}
