import { drawBox, drawShader, type Frame, type Key, matchesShortcut, paint, type Rect, widthOf, wrap } from "tui"
import type { ScreenContext, ScreenModule } from "../../lib/contracts.ts"
import { centerText } from "../shell-kit/shell-kit.component.ts"
import { PALETTE } from "../shell-kit/shell-kit.config.ts"
import {
  blockMask,
  blockScale,
  clamp01,
  createEntryClock,
  hash2,
  hex,
  isActionKey,
  mix,
  smoothstep,
} from "../shell-kit/shell-kit.utils.ts"
import { BOOT_CARDS, BOOT_TEXT, MEMORY_STYLE, PUBLISHER_FADE_MS, TOWERS } from "./boot-screen.config.ts"
import type { BootOptions, BootPosition } from "./boot-screen.types.ts"

const TOTAL_MS = BOOT_CARDS.reduce((sum, card) => sum + card.ms, 0)

function startOf(index: number): number {
  return BOOT_CARDS.slice(0, index).reduce((sum, card) => sum + card.ms, 0)
}

/** The card at `elapsed` ms into the sequence, or null when it is over. */
export function bootPosition(elapsed: number): BootPosition | null {
  let start = 0
  for (const [index, card] of BOOT_CARDS.entries()) {
    if (elapsed < start + card.ms) return { card: card.id, index, into: elapsed - start, length: card.ms }
    start += card.ms
  }
  return null
}

function defaultBell(): void {
  if (process.stdout.isTTY === true) process.stdout.write(BOOT_TEXT.bell)
}

/** Translucent cube towers rising from a blue void. `seconds` is time since the towers card began. */
function towerShade(width: number, height: number, seconds: number, dim: number) {
  const camZ = seconds * TOWERS.dolly
  const camX = seconds * TOWERS.pan
  const baseLayer = Math.ceil(camZ)
  return (x: number, y: number): number => {
    const u = (x - width / 2) / height
    const v = (height / 2 - y) / height
    let colour = mix(TOWERS.voidTop, TOWERS.voidLow, clamp01(0.55 - v))
    let cover = 0
    let r = 0
    let g = 0
    let b = 0
    for (let layer = 0; layer < TOWERS.layers && cover < 0.97; layer++) {
      const cellZ = baseLayer + layer
      const depth = (cellZ - camZ) * TOWERS.layerStep + TOWERS.nearest
      const wx = camX + u * depth * TOWERS.lens
      const wy = TOWERS.eyeHeight + v * depth * TOWERS.lens
      const cellX = Math.floor(wx)
      if (hash2(cellX, cellZ) > TOWERS.density) continue
      const fx = wx - cellX
      const half = TOWERS.width / 2
      if (Math.abs(fx - 0.5) > half) continue
      const grow = smoothstep(0, 1, (seconds - hash2(cellZ, cellX) * TOWERS.riseSpread) / TOWERS.rise)
      const top = (0.5 + hash2(cellX + 7, cellZ) * TOWERS.maxHeight) * grow
      if (wy < 0 || wy > top) continue
      const side = Math.abs(fx - 0.5) > half - TOWERS.edge
      const seam = wy % 1 < TOWERS.edge || top - wy < TOWERS.edge
      const edge = side || seam
      const alpha = edge ? TOWERS.edgeAlpha : TOWERS.alpha
      const fog = Math.exp(-depth * TOWERS.fog)
      const tint = mix(TOWERS.voidLow, edge ? TOWERS.cubeEdge : TOWERS.cube, fog)
      const weight = (1 - cover) * alpha
      r += ((tint >> 16) & 255) * weight
      g += ((tint >> 8) & 255) * weight
      b += (tint & 255) * weight
      cover += weight
    }
    const rest = 1 - cover
    r += ((colour >> 16) & 255) * rest
    g += ((colour >> 8) & 255) * rest
    b += (colour & 255) * rest
    colour = (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)
    return mix(PALETTE.void, colour, dim)
  }
}

function drawTowers(frame: Frame, rect: Rect, seconds: number, dim: number, logo: number): void {
  const width = rect.columns
  const height = rect.rows * 2
  const shade = towerShade(width, height, seconds, dim)
  const scale = blockScale(BOOT_TEXT.wordmark, Math.floor(width * 0.9), TOWERS.maxScale)
  const mask = blockMask(BOOT_TEXT.wordmark, scale)
  const left = Math.floor((width - mask.width) / 2)
  const top = Math.floor(height * 0.4 - mask.height / 2)
  drawShader(frame, rect, (x, y, time) => {
    const base = shade(x, y)
    if (logo <= 0 || !mask.lit(x - left, y - top)) return base
    const shine = 0.5 + 0.5 * Math.sin(time * 2 + x * 0.08)
    const lit = mix(TOWERS.wordmarkColour, TOWERS.wordmarkShine, shine * 0.5)
    return mix(base, lit, logo)
  })
  if (logo > 0) {
    const row = rect.y + Math.floor((top + mask.height) / 2) + 2
    const fg = hex(mix(PALETTE.void, PALETTE.text, logo))
    const bg = hex(mix(PALETTE.void, TOWERS.voidTop, dim))
    centerText(frame, rect, row, BOOT_TEXT.maker, { fg, bg })
    centerText(frame, rect, rect.y + rect.rows - 2, BOOT_TEXT.trademark, { fg: hex(mix(PALETTE.void, PALETTE.muted, logo)), bg })
  }
}

function drawMemory(frame: Frame, rect: Rect, selected: number): void {
  paint(frame, rect, { bg: hex(MEMORY_STYLE.bg) })
  const width = Math.min(rect.columns - 4, MEMORY_STYLE.boxWidth)
  const box: Rect = {
    x: rect.x + Math.floor((rect.columns - width) / 2),
    y: rect.y + Math.max(0, Math.floor((rect.rows - MEMORY_STYLE.boxRows) / 2)),
    columns: width,
    rows: Math.min(rect.rows, MEMORY_STYLE.boxRows),
  }
  paint(frame, box, { bg: hex(MEMORY_STYLE.box) })
  const inner = drawBox(frame.cells, box, { border: "double", title: ` ${BOOT_TEXT.memoryTitle} ` })
  const body = { fg: hex(PALETTE.cream), bg: hex(MEMORY_STYLE.box) }
  const lines = wrap(BOOT_TEXT.memoryBody, Math.max(1, inner.columns - 2))
  lines.forEach((line, index) => centerText(frame, inner, inner.y + 1 + index, line, body))
  const optionRow = inner.y + inner.rows - 2
  const [first, second] = BOOT_TEXT.memoryOptions
  const label = (value: string, index: number) =>
    index === selected
      ? `${BOOT_TEXT.optionOpen}${value}${BOOT_TEXT.optionClose}`
      : `${BOOT_TEXT.optionPad}${value}${BOOT_TEXT.optionPad}`
  const line = `${label(first, 0)}${BOOT_TEXT.optionGap}${label(second, 1)}`
  const x = centerText(frame, inner, optionRow, line, body)
  const highlight = { fg: hex(PALETTE.night), bg: hex(PALETTE.sodium), bold: true }
  const pick = selected === 0 ? label(first, 0) : label(second, 1)
  const offset = selected === 0 ? 0 : widthOf(label(first, 0)) + widthOf(BOOT_TEXT.optionGap)
  centerText(frame, { x: x + offset, y: optionRow, columns: widthOf(pick), rows: 1 }, optionRow, pick, highlight)
}

function drawPublisher(frame: Frame, rect: Rect, into: number, length: number): void {
  paint(frame, rect, { bg: hex(PALETTE.void) })
  const fade = Math.min(clamp01(into / PUBLISHER_FADE_MS), clamp01((length - into) / PUBLISHER_FADE_MS))
  const middle = rect.y + Math.floor(rect.rows / 2)
  centerText(frame, rect, middle - 1, BOOT_TEXT.publisher, {
    fg: hex(mix(PALETTE.void, PALETTE.cream, fade)),
    bg: hex(PALETTE.void),
    bold: true,
  })
  centerText(frame, rect, middle + 1, BOOT_TEXT.presents, { fg: hex(mix(PALETTE.void, PALETTE.muted, fade)), bg: hex(PALETTE.void) })
}

/** The console boot parody. Any key skips a card, Enter skips the lot. */
export function createBootScreen(options: BootOptions = {}): ScreenModule {
  const bell = options.bell ?? defaultBell
  const clock = createEntryClock()
  let start: number | null = null
  let last = 0
  let skip = 0
  let rang = false
  let choice = 0
  let done = false

  function elapsed(time: number): number {
    return time - (start ?? time) + skip
  }

  function finish(ctx: ScreenContext): void {
    if (done) return
    done = true
    ctx.go({ kind: "title" })
  }

  return {
    view(frame, ctx) {
      const fresh = clock.enter(frame.time)
      last = frame.time
      // Restart only on a real return after finishing; a stall or Ctrl+Z resume keeps going.
      if (start === null || (fresh && done)) {
        start = frame.time
        skip = 0
        rang = false
        choice = 0
        done = false
      }
      paint(frame, frame.rect, { bg: hex(PALETTE.void) })
      const at = bootPosition(elapsed(frame.time))
      if (at === null) {
        finish(ctx)
        return
      }
      if (!rang) {
        rang = true
        if (ctx.settings.bell) bell()
      }
      const towersStart = startOf(1)
      const seconds = Math.max(0, elapsed(frame.time) - towersStart) / 1000
      switch (at.card) {
        case "black":
          break
        case "towers":
          drawTowers(frame, frame.rect, seconds, smoothstep(0, TOWERS.fadeInMs, at.into), 0)
          break
        case "wordmark": {
          const dim = 1 - (1 - TOWERS.wordmarkDim) * smoothstep(0, TOWERS.wordmarkFadeMs, at.into)
          drawTowers(frame, frame.rect, seconds, dim, smoothstep(TOWERS.wordmarkDelayMs, TOWERS.wordmarkFadeMs, at.into))
          break
        }
        case "memory":
          drawMemory(frame, frame.rect, choice)
          break
        case "publisher":
          drawPublisher(frame, frame.rect, at.into, at.length)
          break
      }
      const hint = { fg: hex(PALETTE.border), bg: hex(PALETTE.void) }
      if (at.card === "black" || at.card === "publisher") {
        centerText(frame, frame.rect, frame.rect.y + frame.rect.rows - 1, BOOT_TEXT.skip, hint)
      }
    },
    keys(key: Key, ctx) {
      if (!isActionKey(key)) return false
      if (matchesShortcut(key, "enter")) {
        finish(ctx)
        return true
      }
      const at = bootPosition(elapsed(last))
      if (at === null) {
        finish(ctx)
        return true
      }
      if (at.card === "memory" && (matchesShortcut(key, "left") || matchesShortcut(key, "right"))) {
        choice = 1 - choice
        return true
      }
      skip += at.length - at.into
      if (bootPosition(elapsed(last)) === null) finish(ctx)
      return true
    },
  }
}

export const BOOT_TOTAL_MS = TOTAL_MS

export const bootScreen: ScreenModule = createBootScreen()
