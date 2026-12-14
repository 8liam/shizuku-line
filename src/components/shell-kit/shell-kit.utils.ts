import type { Color, Key, StyleInput } from "tui"
import { BLOCK_FONT, ENTRY_GAP_MS, GLYPH, NON_ACTION_KEYS, PALETTE, type PaletteColour, RAIN } from "./shell-kit.config.ts"
import type { BlockMask, EntryClock } from "./shell-kit.types.ts"

/** 0xrrggbb to "#rrggbb". */
export function hex(colour: number): Color {
  return `#${(colour & 0xffffff).toString(16).padStart(6, "0")}`
}

/** A text style from palette names. */
export function ink(fg: PaletteColour, bg: PaletteColour, extra: Omit<StyleInput, "fg" | "bg"> = {}): StyleInput {
  return { ...extra, fg: hex(PALETTE[fg]), bg: hex(PALETTE[bg]) }
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value
}

/** Linear blend of two 0xrrggbb colours. */
export function mix(a: number, b: number, t: number): number {
  const k = clamp01(t)
  const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k
  const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k
  const bl = (a & 255) + ((b & 255) - (a & 255)) * k
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl)
}

/** A number from 0 to 1 that is always the same for the same two integers. */
export function hash2(a: number, b: number): number {
  let value = (Math.imul(a + 1, 374761393) + Math.imul(b + 1, 668265263)) | 0
  value = Math.imul(value ^ (value >>> 13), 1274126177)
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/** Big block text as a pixel mask, scaled by `scale`. */
export function blockMask(value: string, scale: number): BlockMask {
  const glyphs = [...value.toUpperCase()].map((char) => BLOCK_FONT[char] ?? BLOCK_FONT[" "] ?? [])
  const step = GLYPH.width + GLYPH.gap
  const width = Math.max(0, glyphs.length * step - GLYPH.gap) * scale
  const height = GLYPH.height * scale
  return {
    width,
    height,
    lit: (x, y) => {
      if (x < 0 || y < 0 || x >= width || y >= height) return false
      const px = Math.floor(x / scale)
      const py = Math.floor(y / scale)
      const glyph = glyphs[Math.floor(px / step)]
      const column = px % step
      if (glyph === undefined || column >= GLYPH.width) return false
      return glyph[py]?.[column] === "#"
    },
  }
}

/** Largest integer scale at which `value` fits `columns` pixels, at least 1. */
export function blockScale(value: string, columns: number, max: number): number {
  const base = blockMask(value, 1).width
  return Math.max(1, Math.min(max, Math.floor(columns / Math.max(1, base))))
}

export function createEntryClock(): EntryClock {
  let start = 0
  let last = Number.NEGATIVE_INFINITY
  return {
    enter(time) {
      const fresh = time - last > ENTRY_GAP_MS || time < last
      if (fresh) start = time
      last = time
      return fresh
    },
    since: (time) => time - start,
    get last() {
      return last
    },
  }
}

/** True for a real press or auto-repeat; a key release from `heldKeys` terminals is ignored. */
export function isPress(key: Key): boolean {
  return key.event !== "release"
}

const NON_ACTION: ReadonlySet<string> = new Set(NON_ACTION_KEYS)

/** A deliberate press: not a release, not Ctrl or Alt chords (Ctrl+C must still quit), not focus or mouse noise. */
export function isActionKey(key: Key): boolean {
  return isPress(key) && !key.ctrl && !key.alt && !NON_ACTION.has(key.name)
}

/** Steps an index through `count` items, wrapping. */
export function stepIndex(index: number, delta: number, count: number): number {
  if (count <= 0) return 0
  return (((index + delta) % count) + count) % count
}

/** Rain streak brightness 0..1 at a pixel. `columns` is the share of pixel columns that carry rain. */
export function rainAt(x: number, y: number, height: number, time: number, columns: number): number {
  if (hash2(x, 17) > columns) return 0
  const speed = (0.7 + hash2(x, 3)) * RAIN.speed * height
  const period = height * (0.6 + hash2(x, 9))
  const at = (y + time * speed + hash2(x, 5) * period) % period
  const length = RAIN.length * height
  return at < length ? 1 - at / length : 0
}
