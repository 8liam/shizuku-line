import { hash2, mix, scale } from "./color.ts"
import { FACE_COLOURS as F, FACE_SIZE, SPRITE_HEIGHTS } from "./sprite-art.config.ts"
import type { SpriteArt } from "./engine.types.ts"

/**
 * Full-screen faces for the jumpscares, painted procedurally at FACE_SIZE square. Each painter
 * gets (u, v) in -1..1 with v growing down, plus the integer pixel, and returns a colour or -1 for
 * transparent. Shape numbers are art.
 */
type Painter = (u: number, v: number, x: number, y: number) => number

const TRANSPARENT = -1

function ellipse(u: number, v: number, cx: number, cy: number, rx: number, ry: number): number {
  const du = (u - cx) / rx
  const dv = (v - cy) / ry
  return du * du + dv * dv
}

/** Wet black hair with a few shining strands and drips at the ends. */
function hair(u: number, v: number, x: number, y: number): number {
  const strand = Math.sin(u * 46 + Math.sin(v * 5 + u * 3) * 2.2)
  if (strand > 0.86) return F.hairShine
  if (hash2(x, y) > 0.985) return F.drip
  return F.hair
}

/** A hollow eye: black, with a pinprick pupil that stares. */
function hollowEye(u: number, v: number, cx: number, cy: number, r: number, pupil: boolean): number {
  const d = ellipse(u, v, cx, cy, r, r * 1.15)
  if (d > 1) return TRANSPARENT
  if (pupil && ellipse(u, v, cx, cy + r * 0.1, r * 0.16, r * 0.16) < 1) return F.pupil
  return d > 0.8 ? F.skinShade : F.hole
}

const woman: Painter = (u, v, x, y) => {
  const width = 0.72 + Math.max(0, v) * 0.22
  const top = ellipse(u, v, 0, -0.2, 0.74, 0.8) < 1
  if (!top && !(v > -0.2 && Math.abs(u) < width)) return TRANSPARENT
  const gap = 0.1 + 0.04 * Math.sin(v * 7) + (v > -0.4 && v < 0.6 ? 0.04 : -0.2)
  if (Math.abs(u - 0.03) < gap && v > -0.55 && v < 0.75) {
    if (ellipse(u, v, 0.05, -0.1, 0.1, 0.055) < 1) {
      if (ellipse(u, v, 0.07, -0.1, 0.03, 0.04) < 1) return F.hole
      return hash2(x, y) > 0.6 ? F.vein : F.sclera
    }
    if (v > 0.32 && v < 0.38) return F.mouth
    return mix(F.skinShade, F.skin, 1 - Math.abs(u) * 5)
  }
  return hair(u, v, x, y)
}

const windowFace: Painter = (u, v, x, y) => {
  const glass = hash2(x, Math.floor(y / 3) + x * 7) > 0.93 ? 0.35 : 0
  const paint = (colour: number): number => (glass > 0 ? mix(colour, F.glass, glass) : colour)
  for (const side of [-1, 1]) {
    const palm = ellipse(u, v, side * 0.82, 0.05, 0.16, 0.22) < 1
    const finger = v < -0.1 && v > -0.6 && Math.abs(((u - side * 0.82) * 12) % 2) < 0.9 && Math.abs(u - side * 0.82) < 0.18
    if (palm || finger) return paint(mix(F.skinDead, F.skin, 0.6))
  }
  if (ellipse(u, v, 0, 0, 0.62, 0.86) > 1) return TRANSPARENT
  if (v < -0.62 || ellipse(u, v, 0, 0, 0.6, 0.84) > 0.86) return paint(hair(u, v, x, y))
  for (const side of [-1, 1]) {
    const eye = hollowEye(u, v, side * 0.26, -0.18, 0.17, false)
    if (eye !== TRANSPARENT) return paint(eye)
  }
  const mouth = ellipse(u, v, 0, 0.44, 0.2, 0.26)
  if (mouth < 1) return paint(mouth < 0.6 ? F.hole : F.mouth)
  const pressed = 1 - ellipse(u, v, 0, 0.05, 0.5, 0.6) * 0.5
  return paint(mix(F.skinShade, F.skin, Math.max(0, Math.min(1, pressed))))
}

const phoneFace: Painter = (u, v, x, y) => {
  const warp = u + Math.sin(v * 22) * 0.04
  const line = hash2(0, y) > 0.82
  const grain = hash2(x, y)
  if (ellipse(warp, v, 0, 0, 0.66, 0.9) > 1) return grain > 0.9 ? F.static : TRANSPARENT
  let colour = mix(F.skinShade, F.static, Math.max(0, 0.7 - ellipse(warp, v, 0, -0.1, 0.7, 0.9) * 0.6))
  for (const side of [-1, 1]) {
    const eye = hollowEye(warp, v, side * 0.27, -0.2, 0.16, true)
    if (eye !== TRANSPARENT) colour = eye
  }
  const mouth = ellipse(warp, v, 0, 0.42, 0.52, 0.1 + Math.abs(warp) * 0.05)
  if (mouth < 1) colour = Math.abs(((warp * 10) % 1)) < 0.2 && mouth > 0.4 ? F.sclera : F.hole
  if (line) colour = mix(colour, F.static, 0.5)
  return grain > 0.92 ? F.static : grain < 0.06 ? F.hole : colour
}

const conductorFace: Painter = (u, v, x, y) => {
  if (v < -0.38) {
    if (ellipse(u, v, 0, -0.38, 0.8, 0.62) > 1) return TRANSPARENT
    if (ellipse(u, v, 0, -0.62, 0.12, 0.1) < 1) return F.badge
    return hash2(x, y) > 0.9 ? scale(F.cap, 1.3) : F.cap
  }
  if (v < -0.26) return Math.abs(u) < 0.86 ? F.brim : TRANSPARENT
  if (v > 0.72) {
    if (Math.abs(u) > 0.9) return TRANSPARENT
    return Math.abs(u) < 0.3 + (v - 0.72) ? F.collar : F.cap
  }
  if (ellipse(u, v, 0, 0.1, 0.56, 0.72) > 1) return Math.abs(u) < 0.6 && v > 0.5 ? F.skinShade : TRANSPARENT
  const shadow = Math.max(0, 1 - (v + 0.26) * 2.5)
  let light = 1 - ellipse(u, v, 0, 0.15, 0.6, 0.8) * 0.45 - shadow * 0.7
  for (const side of [-1, 1]) {
    if (ellipse(u, v, side * 0.22, -0.02, 0.14, 0.08) < 1) light -= 0.12
  }
  return mix(F.skinShade, F.skin, Math.max(0, Math.min(1, light)))
}

const caughtFace: Painter = (u, v, x, y) => {
  if (Math.abs(u) > 0.98) return TRANSPARENT
  const face = ellipse(u, v, 0, 0.05, 0.5, 0.82)
  if (face > 1) return hair(u, v, x, y)
  for (const side of [-1, 1]) {
    const eye = hollowEye(u, v, side * 0.22, -0.2, 0.15, true)
    if (eye !== TRANSPARENT) return eye
    if (Math.abs(u - side * 0.22) < 0.025 && v > -0.05 && v < 0.2 + hash2(x, 3) * 0.3) return F.blood
  }
  const mouth = ellipse(u, v, 0, 0.48, 0.16, 0.34)
  if (mouth < 1) return mouth < 0.7 ? F.hole : F.blood
  if (Math.abs(u) < 0.5 && v < -0.5 && Math.sin(u * 30) > 0.2) return hair(u, v, x, y)
  return mix(F.skinShade, F.skinDead, Math.max(0, 1 - face))
}

export const FACE_PAINTERS = {
  "face-woman": woman,
  "face-window": windowFace,
  "face-phone": phoneFace,
  "face-conductor": conductorFace,
  "face-caught": caughtFace,
} as const satisfies Record<string, Painter>

export type FaceId = keyof typeof FACE_PAINTERS

export function paintFace(id: FaceId): SpriteArt {
  const size = FACE_SIZE
  const pixels = new Uint32Array(size * size)
  const mask = new Uint8Array(size * size)
  const painter: Painter = FACE_PAINTERS[id]
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = ((x + 0.5) / size) * 2 - 1
      const v = ((y + 0.5) / size) * 2 - 1
      const colour = painter(u, v, x, y)
      if (colour < 0) continue
      pixels[y * size + x] = colour
      mask[y * size + x] = 1
    }
  }
  return { width: size, height: size, worldHeight: SPRITE_HEIGHTS.face, pixels, mask }
}
