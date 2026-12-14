import { TEXTURE_IDS, type TextureId } from "../contracts.ts"
import { blue, green, hash1, hash2, mix, pack, red, scale, valueNoise } from "./color.ts"
import { TEXTURE } from "./engine.config.ts"
import { CITY_LIGHTS, TEX_COLOURS as C } from "./textures.config.ts"

/**
 * Procedural textures. Every texture is TEXTURE.width x TEXTURE.height texels in one atlas. A wall
 * texture spans one wall face (s across, t from top to floor). A floor or ceiling texture spans
 * one cell (s along +X, t along +Z). Geometry numbers below are art, not logic.
 */
const TW = TEXTURE.width
const TH = TEXTURE.height
const SIZE = TW * TH

export const TEXTURE_SIZE = SIZE

type Generator = (s: number, t: number) => number

function noise(s: number, t: number, frequency: number, seed: number): number {
  return valueNoise(s * frequency, t * frequency, frequency, seed)
}

function grime(colour: number, s: number, t: number, amount: number, seed: number): number {
  const n = noise(s, t, 8, seed) * 0.6 + noise(s, t, 16, seed + 1) * 0.4
  return scale(colour, 1 - amount + amount * 2 * n)
}

function band(t: number, from: number, to: number): boolean {
  return t >= from && t < to
}

function inGlass(s: number, t: number, s0: number, s1: number, t0: number, t1: number): boolean {
  return s >= s0 && s < s1 && t >= t0 && t < t1
}

/** Cream upper, rail, green lower: the base of every tram wall. */
function tramBase(s: number, t: number): number {
  if (t < 0.06) return C.tramGreenDark
  if (band(t, 0.06, 0.46)) return grime(s < 0.04 ? C.tramCreamDark : C.tramCream, s, t, 0.12, 3)
  if (band(t, 0.46, 0.52)) return grime(C.railWood, s, t * 4, 0.2, 4)
  if (t > 0.94) return C.rubber
  const rivet = band(t, 0.55, 0.57) && Math.abs(((s * 4) % 1) - 0.5) < 0.08
  if (rivet) return C.rivet
  return grime(s < 0.04 ? C.tramGreenDark : C.tramGreen, s, t, 0.18, 5)
}

/** Window glass rectangles per texture, for the animated rain and city layer. */
const GLASS: Partial<Record<TextureId, readonly (readonly [number, number, number, number])[]>> = {
  "tram-window": [[0.12, 0.88, 0.12, 0.44]],
  "tram-door": [
    [0.1, 0.42, 0.1, 0.52],
    [0.58, 0.9, 0.1, 0.52],
  ],
}

const GENERATORS = {
  "tram-wall": tramBase,
  "tram-window": (s, t) => {
    if (inGlass(s, t, 0.08, 0.92, 0.09, 0.47)) return C.frame
    return tramBase(s, t)
  },
  "tram-door": (s, t) => {
    if (Math.abs(s - 0.5) < 0.04) return C.rubber
    if (s < 0.04 || s > 0.96) return C.rubber
    if (inGlass(s, t, 0.07, 0.45, 0.07, 0.55) || inGlass(s, t, 0.55, 0.93, 0.07, 0.55)) return C.frame
    if (band(t, 0.62, 0.66)) return C.rivet
    return grime(t < 0.6 ? C.tramCream : C.tramGreen, s, t, 0.15, 7)
  },
  "tram-cab": (s, t) => {
    if (inGlass(s, t, 0.3, 0.7, 0.14, 0.4)) {
      const lamp = Math.hypot(s - 0.62, (t - 0.32) * 0.5) < 0.03
      return lamp ? 0xff2a1a : grime(C.glassNight, s, t, 0.4, 9)
    }
    if (inGlass(s, t, 0.26, 0.74, 0.11, 0.43)) return C.frame
    if (inGlass(s, t, 0.36, 0.64, 0.48, 0.53)) {
      return hash2(Math.floor(s * TW), Math.floor(t * TH)) > 0.5 ? C.black : C.paint
    }
    if (band(t, 0.6, 0.62)) return C.tramCreamDark
    return grime(C.tramGreenDark, s, t, 0.2, 10)
  },
  "tram-bench": (s, t) => {
    if (t < 0.48) return tramBase(s, t)
    if (band(t, 0.48, 0.7)) {
      const tuft = Math.abs(((s * 6) % 1) - 0.5) < 0.06 || Math.abs(((t * 18) % 1) - 0.5) < 0.08
      return grime(tuft ? C.velvet : C.velvetLight, s, t, 0.25, 11)
    }
    if (band(t, 0.7, 0.75)) return grime(C.railWood, s, t * 3, 0.25, 12)
    if (t > 0.94) return C.rubber
    const grill = Math.abs(((s * 10) % 1) - 0.5) < 0.12 && band(t, 0.8, 0.9)
    return grill ? C.black : grime(C.tramGreenDark, s, t, 0.2, 13)
  },
  concrete: (s, t) => {
    const streak = noise(s, 0, 16, 14) * t
    const base = mix(C.concrete, C.concreteDark, Math.min(1, streak * 1.3 + (t > 0.85 ? 0.4 : 0)))
    return grime(base, s, t, 0.18, 15)
  },
  "platform-edge": (s, t) => {
    if (band(t, 0.74, 0.77)) return C.paint
    if (t >= 0.8) {
      const dot = Math.hypot(((s * 8) % 1) - 0.5, ((t * 20) % 1) - 0.5) < 0.3
      return grime(dot ? scale(C.tactile, 1.15) : C.tactile, s, t, 0.2, 16)
    }
    return grime(mix(C.concrete, C.concreteDark, t * 0.6), s, t, 0.2, 17)
  },
  fence: (s, t) => {
    if (s < 0.06 || t < 0.04) return C.frame
    const a = (s * 8 + t * 16) % 1
    const b = (s * 8 - t * 16 + 16) % 1
    if (a < 0.12 || b < 0.12) return grime(C.fenceWire, s, t, 0.3, 18)
    return C.fenceBack
  },
  "shrine-wood": (s, t) => {
    if (band(t, 0.1, 0.16)) return grime(C.shrineWoodLight, s * 3, t, 0.3, 19)
    const plank = Math.floor(s * 4)
    if (((s * 4) % 1) < 0.06) return C.black
    const grain = valueNoise(s * 32, t * 4, 32, 20 + plank)
    return scale(mix(C.shrineWood, C.shrineWoodLight, grain * 0.8), 0.85 + hash1(plank) * 0.25)
  },
  torii: (s, t) => {
    if (t < 0.1) return grime(C.black, s, t, 0.3, 21)
    if (band(t, 0.1, 0.13)) return C.toriiDark
    if (band(t, 0.26, 0.32)) return grime(C.toriiDark, s, t, 0.2, 22)
    if (t > 0.9) return grime(C.black, s, t, 0.3, 23)
    const peel = noise(s, t, 12, 24) > 0.72
    return grime(peel ? C.toriiDark : C.torii, s, t, 0.15, 25)
  },
  vending: (s, t) => {
    if (s < 0.06 || s > 0.94 || t < 0.04) return grime(C.vendingBody, s, t, 0.15, 26)
    if (inGlass(s, t, 0.1, 0.9, 0.08, 0.5)) {
      const slot = Math.floor(s * 6) + Math.floor(t * 9) * 7
      const bottle = ((s * 6) % 1) > 0.25 && ((s * 6) % 1) < 0.75 && ((t * 9) % 1) > 0.2
      if (bottle) {
        const hues = [0xc02020, 0x2050c0, 0xe0e0e0, 0x30a040, 0xe0a020] as const
        return hues[Math.floor(hash1(slot) * hues.length)] ?? C.vendingPanel
      }
      return C.vendingPanel
    }
    if (inGlass(s, t, 0.62, 0.72, 0.58, 0.68)) return 0x40ff60
    if (inGlass(s, t, 0.15, 0.85, 0.84, 0.94)) return C.black
    return grime(C.vendingDark, s, t, 0.2, 27)
  },
  "container-red": (s, t) => container(C.containerRed, s, t, 28),
  "container-blue": (s, t) => container(C.containerBlue, s, t, 29),
  brick: (s, t) => {
    const row = Math.floor(t * 16)
    const shift = row % 2 === 0 ? 0 : 0.5
    const bs = (s * 4 + shift) % 1
    const bt = (t * 16) % 1
    if (bs < 0.08 || bt < 0.12) return C.mortar
    const id = row * 9 + Math.floor(s * 4 + shift)
    return grime(mix(C.brick, C.brickDark, hash1(id)), s, t, 0.2, 30)
  },
  konbini: (s, t) => {
    if (t < 0.18) {
      if (band(t, 0.04, 0.07)) return C.konbiniBlue
      if (band(t, 0.07, 0.1)) return C.konbiniGreen
      if (band(t, 0.1, 0.12)) return C.konbiniOrange
      return C.konbiniSign
    }
    if (t > 0.88) return grime(C.concreteDark, s, t, 0.2, 31)
    if (s < 0.03 || Math.abs(s - 0.5) < 0.02 || t < 0.2) return C.frame
    const shelf = ((t * 7) % 1) > 0.8
    if (shelf) return scale(C.konbiniGlow, 0.55)
    const item = hash2(Math.floor(s * 16), Math.floor(t * 28)) > 0.55
    if (item) return CITY_LIGHTS[Math.floor(hash2(Math.floor(s * 16), Math.floor(t * 28) + 7) * 6)] ?? C.konbiniGlow
    return C.konbiniGlow
  },
  void: (s, t) => (hash2(Math.floor(s * TW), Math.floor(t * TH)) > 0.97 ? 0x101018 : C.void),
  "wood-floor": (s, t) => {
    const plank = Math.floor(s * 5)
    if (((s * 5) % 1) < 0.07) return C.woodFloorDark
    const offset = hash1(plank + 40)
    if (Math.abs(((t + offset) % 1) - 0.5) < 0.012) return C.woodFloorDark
    const grain = valueNoise(s * 40, t * 3, 40, 41 + plank)
    return scale(mix(C.woodFloorDark, C.woodFloor, 0.45 + grain * 0.55), 0.8 + hash1(plank) * 0.3)
  },
  "concrete-floor": (s, t) => {
    const wet = noise(s, t, 4, 42)
    if (wet > 0.66) return mix(C.puddle, C.floorConcrete, (1 - wet) * 2)
    const crack = Math.abs(noise(s, t, 6, 43) - 0.5) < 0.012
    return crack ? C.black : grime(C.floorConcrete, s, t, 0.2, 44)
  },
  water: (s, t) => mix(C.waterDeep, C.waterSurface, noise(s, t, 4, 45)),
  gravel: (s, t) => {
    const h = hash2(Math.floor(s * TW), Math.floor(t * TH))
    const base = h > 0.7 ? C.gravelLight : h < 0.25 ? C.concreteDark : C.gravel
    return grime(base, s, t, 0.3, 46)
  },
  "tile-floor": (s, t) => {
    if (((s * 4) % 1) < 0.07 || ((t * 4) % 1) < 0.07) return C.grout
    return grime(C.tile, s, t, 0.25, 47)
  },
  "tram-ceiling": (s, t) => {
    if (((t * 2) % 1) < 0.06) return C.ceilingRib
    if (Math.abs(s - 0.5) < 0.05) return scale(C.ceiling, 1.25)
    return grime(C.ceiling, s, t, 0.15, 48)
  },
  sky: (s, t) => {
    const cloud = noise(s, t, 4, 49) * 0.6 + noise(s, t, 8, 50) * 0.4
    const glow = mix(C.skyTop, C.skyGlow, t * t)
    return mix(glow, C.cloud, Math.max(0, cloud - 0.45) * (1 - t * 0.5))
  },
} as const satisfies Record<TextureId, Generator>

function container(colour: number, s: number, t: number, seed: number): number {
  if (t < 0.05 || t > 0.95) return scale(colour, 0.5)
  const rib = 0.75 + 0.25 * Math.sin(s * Math.PI * 16)
  const rust = noise(s, t, 10, seed) * t
  return grime(mix(scale(colour, rib), C.rust, Math.min(1, rust * 0.9)), s, t, 0.12, seed + 1)
}

export const TEXTURE_INDEX: Readonly<Record<TextureId, number>> = Object.fromEntries(
  TEXTURE_IDS.map((id, index) => [id, index]),
) as Record<TextureId, number>

/** Static base texels for every texture, back to back. */
const base = new Uint32Array(TEXTURE_IDS.length * SIZE)
/** What the renderer samples. Animated textures are rewritten into it once per frame. */
export const atlas = new Uint32Array(TEXTURE_IDS.length * SIZE)
/** 1 where a texel is window glass. */
const glassMask = new Uint8Array(TEXTURE_IDS.length * SIZE)

TEXTURE_IDS.forEach((id, index) => {
  const generate: Generator = GENERATORS[id]
  const glass = GLASS[id] ?? []
  for (let y = 0; y < TH; y++) {
    for (let x = 0; x < TW; x++) {
      const s = (x + 0.5) / TW
      const t = (y + 0.5) / TH
      const at = index * SIZE + y * TW + x
      base[at] = generate(s, t)
      for (const [s0, s1, t0, t1] of glass) {
        if (inGlass(s, t, s0, s1, t0, t1)) glassMask[at] = 1
      }
    }
  }
})
atlas.set(base)

/** True when the texture has art. Used by tests. */
export function hasTexture(id: TextureId): boolean {
  const index = TEXTURE_INDEX[id]
  const slice = base.subarray(index * SIZE, (index + 1) * SIZE)
  let distinct = 0
  const first = slice[0] ?? 0
  for (const texel of slice) if (texel !== first) distinct++
  return distinct > 0
}

// ---------------------------------------------------------------------------------------------
// Animated layers, built once.

const CW = TEXTURE.cityWidth
const city = new Uint32Array(CW * TH)
const drops = new Float32Array(SIZE)
/** Per texel, the rain level a droplet needs before it shows, so light rain leaves dry glass. */
const dropRank = new Float32Array(SIZE)
const rippleA = new Float32Array(SIZE)
const rippleB = new Float32Array(SIZE)

for (let y = 0; y < TH; y++) {
  for (let x = 0; x < CW; x++) {
    const t = y / TH
    let colour = mix(C.glassNight, 0x141a2a, t)
    const skyline = 0.35 + valueNoise(x / 6, 0, CW / 6, 60) * 0.3
    if (t > skyline) {
      colour = 0x05070a
      const lit = hash2(Math.floor(x / 2), Math.floor(y / 3)) > 0.86
      if (lit) colour = mix(0x05070a, 0xd8b060, 0.55)
    }
    city[y * CW + x] = colour
  }
}
for (let n = 0; n < 34; n++) {
  const cx = hash1(n * 3 + 1) * CW
  const cy = (0.35 + hash1(n * 3 + 2) * 0.55) * TH
  const radius = 1.2 + hash1(n * 3 + 3) * 2.6
  const light = CITY_LIGHTS[n % CITY_LIGHTS.length] ?? 0xffffff
  for (let y = Math.floor(cy - radius * 2); y <= cy + radius * 2; y++) {
    for (let x = Math.floor(cx - radius); x <= cx + radius; x++) {
      if (y < 0 || y >= TH) continue
      const wx = ((x % CW) + CW) % CW
      const d = Math.hypot(x - cx, (y - cy) / 2) / radius
      if (d >= 1) continue
      const at = y * CW + wx
      city[at] = mix(city[at] ?? 0, light, (1 - d) * 0.85)
    }
  }
}
for (let n = 0; n < 70; n++) {
  const x = Math.floor(hash1(n + 500) * TW)
  const y = Math.floor(hash1(n + 700) * TH)
  const trail = hash1(n + 900) > 0.6 ? 2 + Math.floor(hash1(n + 950) * 6) : 0
  const rank = hash1(n + 1100)
  drops[y * TW + x] = 1
  dropRank[y * TW + x] = rank
  for (let k = 1; k <= trail; k++) {
    const at = ((y - k + TH) % TH) * TW + x
    drops[at] = Math.max(drops[at] ?? 0, 0.5 - k * 0.06)
    dropRank[at] = rank
  }
}
for (let y = 0; y < TH; y++) {
  for (let x = 0; x < TW; x++) {
    rippleA[y * TW + x] = valueNoise((x / TW) * 4, (y / TH) * 8, 4, 70) * 0.5 + 0.5 * valueNoise((x / TW) * 8, (y / TH) * 16, 8, 71)
    rippleB[y * TW + x] = valueNoise((x / TW) * 6, (y / TH) * 6, 6, 72)
  }
}

const WINDOW_IDS = ["tram-window", "tram-door"] as const satisfies readonly TextureId[]
const FLICKER_IDS = ["konbini", "vending"] as const satisfies readonly TextureId[]
const WATER = TEXTURE_INDEX.water

/** Rewrites the animated textures in the atlas for this moment. Allocates nothing. */
export function updateAnimatedTextures(time: number, tramMoving: boolean, rain: number): void {
  const scroll = time * (tramMoving ? TEXTURE.cityMovingSpeed : TEXTURE.cityIdleSpeed)
  const scrollInt = Math.floor(scroll)
  const fall = Math.floor(time * TEXTURE.dropSpeed)
  for (const id of WINDOW_IDS) {
    const offset = TEXTURE_INDEX[id] * SIZE
    for (let y = 0; y < TH; y++) {
      const dropRow = ((y - fall) % TH + TH) % TH
      for (let x = 0; x < TW; x++) {
        const at = offset + y * TW + x
        if (glassMask[at] !== 1) continue
        let colour = city[y * CW + ((x * 2 + scrollInt) % CW)] ?? 0
        const drop = drops[dropRow * TW + x] ?? 0
        if (drop > 0 && (dropRank[dropRow * TW + x] ?? 1) < rain) colour = mix(colour, C.glassDrop, drop * 0.6)
        atlas[at] = colour
      }
    }
  }
  const offA = Math.floor(time * TEXTURE.waterSpeedA)
  const offB = Math.floor(time * TEXTURE.waterSpeedB)
  const water = WATER * SIZE
  for (let y = 0; y < TH; y++) {
    for (let x = 0; x < TW; x++) {
      const a = rippleA[((y + offA) % TH) * TW + x] ?? 0
      const b = rippleB[y * TW + ((x + offB) % TW)] ?? 0
      const h = (a + b) * 0.5
      const colour = base[water + y * TW + x] ?? 0
      atlas[water + y * TW + x] = h > 0.66 ? mix(colour, C.waterGlint, (h - 0.66) * 2.2) : scale(colour, 0.7 + h * 0.6)
    }
  }
  const beat = Math.floor(time * 14)
  for (const id of FLICKER_IDS) {
    const offset = TEXTURE_INDEX[id] * SIZE
    const roll = hash1(beat + offset)
    const k = roll > 0.93 ? 1 - TEXTURE.flicker * 3 : 1 - TEXTURE.flicker * roll
    for (let i = 0; i < SIZE; i++) {
      const c = base[offset + i] ?? 0
      atlas[offset + i] = pack(red(c) * k, green(c) * k, blue(c) * k)
    }
  }
}
