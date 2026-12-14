import { drawBox, type Frame, matchesShortcut, paint, type Rect, text, truncate, widthOf } from "tui"
import type { Screen, ScreenModule } from "../../lib/contracts.ts"
import { type Settings, settingsSchema } from "../../lib/settings/settings.schema.ts"
import { saveSettings } from "../../lib/settings/settings-store.ts"
import { centerText, isBack, menuMove, paintNight } from "../shell-kit/shell-kit.component.ts"
import { PALETTE } from "../shell-kit/shell-kit.config.ts"
import { hex, ink, isPress } from "../shell-kit/shell-kit.utils.ts"
import { SETTINGS_LAYOUT, SETTINGS_ROWS, SETTINGS_TEXT } from "./settings-menu.config.ts"
import type { NumberRow, SettingsBack, SettingsMenuOptions, SettingsRow } from "./settings-menu.types.ts"

const ROWS: readonly SettingsRow[] = SETTINGS_ROWS

/** "pause" is the Screen kind "paused". */
const BACK_SCREEN: Readonly<Record<SettingsBack, Screen>> = {
  title: { kind: "title" },
  pause: { kind: "paused" },
}

function formatNumber(row: NumberRow, value: number): string {
  if (value === 0 && row.zeroLabel !== undefined) return row.zeroLabel
  return `${(value * (row.display ?? 1)).toFixed(row.decimals)}${row.suffix}`
}

/** The value a row shows. */
export function rowValue(row: SettingsRow, settings: Settings): string {
  switch (row.kind) {
    case "number":
      return formatNumber(row, settings[row.key])
    case "toggle":
      return settings[row.key] ? SETTINGS_TEXT.on : SETTINGS_TEXT.off
    case "choice":
      return row.options.find((option) => option.value === settings[row.key])?.label ?? String(settings[row.key])
    case "locked":
      return row.value
  }
}

/** Settings after nudging `row` by `delta` (-1 or 1), or null for a locked row. Always valid. */
export function changeRow(row: SettingsRow, settings: Settings, delta: number): Settings | null {
  let next: Settings
  switch (row.kind) {
    case "locked":
      return null
    case "toggle":
      next = { ...settings, [row.key]: !settings[row.key] }
      break
    case "number": {
      const raw = settings[row.key] + row.step * delta
      const clamped = Math.min(row.max, Math.max(row.min, raw))
      next = { ...settings, [row.key]: Number(clamped.toFixed(4)) }
      break
    }
    case "choice": {
      const index = row.options.findIndex((option) => option.value === settings[row.key])
      const option = row.options[Math.min(row.options.length - 1, Math.max(0, index + delta))]
      if (option === undefined) return settings
      next = { ...settings, resolutionScale: option.value }
      break
    }
  }
  const parsed = settingsSchema.safeParse(next)
  return parsed.success ? parsed.data : settings
}

function drawRow(frame: Frame, inner: Rect, y: number, row: SettingsRow, settings: Settings, active: boolean, shake: number): void {
  const base = active ? ink("night", "sodium", { bold: true }) : ink("text", "panel")
  paint(frame, { x: inner.x, y, columns: inner.columns, rows: 1 }, base)
  const label = truncate(row.label, SETTINGS_LAYOUT.labelWidth)
  text(frame, inner.x + 1, y, label, base, inner)
  const locked = row.kind === "locked"
  const flashing = locked && shake !== 0
  const value = flashing ? SETTINGS_TEXT.locked : rowValue(row, settings)
  const shown = locked ? `${SETTINGS_TEXT.lockedOpen}${value}${SETTINGS_TEXT.lockedClose}` : `${SETTINGS_TEXT.arrowLeft}${value}${SETTINGS_TEXT.arrowRight}`
  const valueStyle = flashing
    ? ink("cream", "red", { bold: true })
    : locked
      ? active
        ? ink("night", "sodium", { bold: true })
        : ink("muted", "panel")
      : base
  const right = inner.x + inner.columns - 1
  const x = right - widthOf(shown) + (flashing ? shake : 0)
  text(frame, x, y, shown, valueStyle, inner)
}

/** The settings screen. `back` is where Esc goes after saving. */
export function createSettingsMenu(back: SettingsBack, options: SettingsMenuOptions = {}): ScreenModule {
  const save = options.save ?? ((settings: Settings) => saveSettings(settings))
  let selected = 0
  let offset = 0
  let lockedAt = Number.NEGATIVE_INFINITY
  let now = 0

  return {
    view(frame, ctx) {
      now = frame.time
      paintNight(frame)
      const rect = frame.rect
      const width = Math.min(rect.columns - 2, SETTINGS_LAYOUT.width)
      const height = Math.min(rect.rows, ROWS.length + SETTINGS_LAYOUT.chrome)
      const panel: Rect = {
        x: rect.x + Math.floor((rect.columns - width) / 2),
        y: rect.y + Math.floor((rect.rows - height) / 2),
        columns: width,
        rows: height,
      }
      paint(frame, panel, { bg: hex(PALETTE.panel) })
      const inner = drawBox(frame.cells, panel, { border: "single", title: ` ${SETTINGS_TEXT.title} ` })
      centerText(frame, inner, inner.y, SETTINGS_TEXT.subtitle, ink("muted", "panel", { italic: true }))
      const listTop = inner.y + 2
      const visible = Math.max(1, inner.rows - 6)
      if (selected < offset) offset = selected
      if (selected >= offset + visible) offset = selected - visible + 1
      const since = frame.time - lockedAt
      const shake =
        since < SETTINGS_LAYOUT.lockedFlashMs
          ? Math.sin((since / 1000) * SETTINGS_LAYOUT.shakeHz * Math.PI * 2) >= 0
            ? SETTINGS_LAYOUT.shakeCells
            : -SETTINGS_LAYOUT.shakeCells
          : 0
      ROWS.slice(offset, offset + visible).forEach((row, index) => {
        const at = offset + index
        drawRow(frame, inner, listTop + index, row, ctx.settings, at === selected, at === selected ? shake : 0)
      })
      const row = ROWS[selected]
      if (row !== undefined) {
        const describe = row.kind === "locked" && shake !== 0 ? `${SETTINGS_TEXT.locked}. ${row.description}` : row.description
        centerText(frame, inner, listTop + visible + 1, truncate(describe, inner.columns - 2), ink("sodium", "panel"))
      }
      centerText(frame, inner, inner.y + inner.rows - 1, truncate(SETTINGS_TEXT.footer, inner.columns), ink("muted", "panel"))
    },
    keys(key, ctx) {
      if (!isPress(key)) return false
      const moved = menuMove(key, selected, ROWS.length)
      if (moved !== null) {
        selected = moved
        return true
      }
      const left = matchesShortcut(key, "left") || matchesShortcut(key, "a")
      const right = matchesShortcut(key, "right") || matchesShortcut(key, "d") || matchesShortcut(key, "enter")
      if (left || right) {
        const row = ROWS[selected]
        if (row === undefined) return true
        const next = changeRow(row, ctx.settings, left ? -1 : 1)
        if (next === null) lockedAt = now
        else ctx.setSettings(next)
        return true
      }
      if (isBack(key)) {
        ctx.setSettings(ctx.settings)
        save(ctx.settings)
        ctx.go(BACK_SCREEN[back])
        return true
      }
      return false
    },
  }
}

export const settingsMenus: Readonly<Record<SettingsBack, ScreenModule>> = {
  title: createSettingsMenu("title"),
  pause: createSettingsMenu("pause"),
}

/** The settings menu that returns to the title. Use `settingsMenus[screen.back]` to route by Screen. */
export const settingsMenu: ScreenModule = settingsMenus.title
