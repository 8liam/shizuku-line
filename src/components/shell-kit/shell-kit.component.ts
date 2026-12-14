import { type Frame, matchesShortcut, type Key, type Rect, paint, text, widthOf } from "tui"
import { MENU, PALETTE } from "./shell-kit.config.ts"
import type { MenuItem } from "./shell-kit.types.ts"
import { hex, ink, isPress, stepIndex } from "./shell-kit.utils.ts"

/** Paints the whole rect in the night colour. Every screen calls this first. */
export function paintNight(frame: Frame, rect: Rect = frame.rect): void {
  paint(frame, rect, { bg: hex(PALETTE.night) })
}

/** Writes `value` centred on row `y` of `rect`. Returns the column it started at. */
export function centerText(frame: Frame, rect: Rect, y: number, value: string, style: Parameters<typeof text>[4]): number {
  const x = rect.x + Math.max(0, Math.floor((rect.columns - widthOf(value)) / 2))
  text(frame, x, y, value, style, rect)
  return x
}

/** A vertical menu centred in `rect`, each label on its own dark strip. */
export function drawMenu<T extends string>(
  frame: Frame,
  rect: Rect,
  top: number,
  items: readonly MenuItem<T>[],
  selected: number,
): void {
  const width = Math.max(...items.map((item) => widthOf(item.label))) + widthOf(MENU.cursor) * 2
  const x = rect.x + Math.max(0, Math.floor((rect.columns - width) / 2))
  items.forEach((item, index) => {
    const y = top + index
    if (y >= rect.y + rect.rows) return
    const active = index === selected
    const style = active ? ink("night", "sodium", { bold: true }) : ink("text", "panel")
    paint(frame, { x, y, columns: width, rows: 1 }, style)
    text(frame, x, y, `${active ? MENU.cursor : MENU.blank}${item.label}`, style, rect)
  })
}

/** Handles up and down on a menu. Returns the new index, or null when the key was not a move. */
export function menuMove(key: Key, index: number, count: number): number | null {
  if (!isPress(key)) return null
  if (matchesShortcut(key, "up") || matchesShortcut(key, "w")) return stepIndex(index, -1, count)
  if (matchesShortcut(key, "down") || matchesShortcut(key, "s")) return stepIndex(index, 1, count)
  return null
}

export function isConfirm(key: Key): boolean {
  return isPress(key) && (matchesShortcut(key, "enter") || matchesShortcut(key, "space") || matchesShortcut(key, "f"))
}

export function isBack(key: Key): boolean {
  return isPress(key) && matchesShortcut(key, "escape")
}
