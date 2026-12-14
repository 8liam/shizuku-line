import { drawBox, type Frame, paint, type Rect, text, truncate, widthOf, wrap } from "tui"
import { centerText } from "../shell-kit/shell-kit.component.ts"
import { clamp01, hex, ink } from "../shell-kit/shell-kit.utils.ts"
import { HUD_LOOK, HUD_TEXT, ITEM_LABELS } from "./hud.config.ts"
import type { HudState } from "./hud.types.ts"

/** Writes a label on its own dark strip so it reads over the 3D view. Returns the column after it. */
function label(frame: Frame, x: number, y: number, value: string, style: ReturnType<typeof ink>, clip: Rect): number {
  return text(frame, x, y, ` ${value} `, style, clip)
}

function drawStop(frame: Frame, rect: Rect, state: HudState, maxWidth: number): void {
  const x = rect.x
  const after = label(frame, x, rect.y, truncate(state.levelName, maxWidth), ink("cream", "panel", { bold: true }), rect)
  if (after - x + widthOf(state.levelNameJp) + 2 <= maxWidth) label(frame, after, rect.y, state.levelNameJp, ink("sodium", "panel"), rect)
  if (state.objective !== "") {
    const objective = truncate(`${HUD_TEXT.objective}${state.objective}`, Math.max(1, maxWidth - 2))
    label(frame, x, rect.y + 1, objective, ink("text", "night"), rect)
  }
}

function drawTicket(frame: Frame, rect: Rect, state: HudState): number {
  const stamps = Math.max(0, Math.min(HUD_LOOK.maxStamps, Math.floor(state.stamps)))
  const slots = Array.from({ length: HUD_LOOK.maxStamps }, (_, index) => (index < stamps ? HUD_TEXT.stamped : HUD_TEXT.empty))
  const line = `${HUD_TEXT.ticket} ${slots.join(" ")}`
  const width = widthOf(line) + 2
  const x = rect.x + rect.columns - width
  let at = label(frame, x, rect.y, HUD_TEXT.ticket, ink("night", "cream", { bold: true }), rect)
  slots.forEach((slot, index) => {
    at = text(frame, at, rect.y, `${slot} `, ink(index < stamps ? "red" : "muted", "cream", { bold: true }), rect)
  })
  if (state.holding !== null) {
    const holding = `${HUD_TEXT.holding} ${ITEM_LABELS[state.holding]}`
    label(frame, rect.x + rect.columns - widthOf(holding) - 2, rect.y + 1, holding, ink("tram", "night"), rect)
  }
  return width
}

function drawPrompt(frame: Frame, rect: Rect, prompt: string): void {
  const value = prompt.startsWith("[") ? prompt : `${HUD_TEXT.interactKey}${prompt}`
  const y = rect.y + Math.max(0, rect.rows - HUD_LOOK.promptLift)
  centerText(frame, rect, y, ` ${truncate(value, rect.columns - 4)} `, ink("night", "sodium", { bold: true }))
}

function drawSpeed(frame: Frame, rect: Rect, speed: number): void {
  const value = `${Math.round(Math.max(0, speed))} ${HUD_TEXT.unit}`
  const width = Math.max(widthOf(value), HUD_LOOK.meterWidth) + 2
  const x = rect.x + rect.columns - width
  const y = rect.y + rect.rows - 2
  paint(frame, { x, y, columns: width, rows: 2 }, ink("text", "panel"))
  const hot = speed >= HUD_LOOK.meterHot
  text(frame, x + width - widthOf(value) - 1, y, value, ink(hot ? "sodium" : "cream", "panel", { bold: true }), rect)
  const filled = Math.round(clamp01(speed / HUD_LOOK.meterMax) * HUD_LOOK.meterWidth)
  const bar = HUD_TEXT.meterOn.repeat(filled) + HUD_TEXT.meterOff.repeat(HUD_LOOK.meterWidth - filled)
  text(frame, x + width - HUD_LOOK.meterWidth - 1, y + 1, bar, ink(hot ? "sodium" : "tram", "panel"), rect)
}

function drawCard(frame: Frame, rect: Rect, card: string): void {
  const width = Math.min(rect.columns - 2, HUD_LOOK.cardWidth)
  const lines = wrap(card, Math.max(1, width - 4))
  const rows = Math.min(rect.rows, lines.length + 4)
  const box: Rect = {
    x: rect.x + Math.floor((rect.columns - width) / 2),
    y: rect.y + Math.floor((rect.rows - rows) / 2),
    columns: width,
    rows,
  }
  const style = { fg: hex(HUD_LOOK.cardFg), bg: hex(HUD_LOOK.cardBg) }
  paint(frame, box, style)
  const inner = drawBox(frame.cells, box, { border: "double", title: HUD_TEXT.cardTitle })
  lines.forEach((line, index) => centerText(frame, inner, inner.y + 1 + index, line, style))
}

/** Draws the HUD over the 3D view inside `rect`. */
export function drawHud(frame: Frame, rect: Rect, state: HudState): void {
  const ticketWidth = drawTicket(frame, rect, state)
  drawStop(frame, rect, state, Math.max(1, rect.columns - ticketWidth - 1))
  if (state.prompt !== null && state.prompt !== "") drawPrompt(frame, rect, state.prompt)
  if (state.showSpeed) drawSpeed(frame, rect, state.speed)
  if (state.card !== null) drawCard(frame, rect, state.card)
}
