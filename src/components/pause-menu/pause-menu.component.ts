import { drawBox, drawShader, matchesShortcut, paint, type Rect } from "tui"
import type { ScreenContext, ScreenModule } from "../../lib/contracts.ts"
import { centerText, drawMenu, isBack, isConfirm, menuMove } from "../shell-kit/shell-kit.component.ts"
import { PALETTE, RAIN } from "../shell-kit/shell-kit.config.ts"
import { hex, ink, isPress, mix, rainAt } from "../shell-kit/shell-kit.utils.ts"
import { PAUSE_ITEMS, PAUSE_LOOK, PAUSE_TEXT } from "./pause-menu.config.ts"
import type { PauseItemId } from "./pause-menu.types.ts"

function choose(id: PauseItemId, ctx: ScreenContext): void {
  switch (id) {
    case "resume":
      ctx.go({ kind: "playing" })
      return
    case "settings":
      ctx.go({ kind: "settings", back: "pause" })
      return
    case "quit":
      ctx.go({ kind: "title" })
      return
  }
}

export function createPauseMenu(): ScreenModule {
  let selected = 0
  return {
    view(frame) {
      const rect = frame.rect
      const height = rect.rows * 2
      drawShader(frame, rect, (x, y, time) => {
        const glass = mix(PAUSE_LOOK.tint, PAUSE_LOOK.glass, y / height)
        return mix(glass, RAIN.colour, rainAt(x, y, height, time * 0.25, PAUSE_LOOK.rainColumns) * PAUSE_LOOK.rainAmount)
      })
      const width = Math.min(rect.columns - 2, PAUSE_LOOK.panelWidth)
      const rows = Math.min(rect.rows, PAUSE_LOOK.panelRows)
      const panel: Rect = {
        x: rect.x + Math.floor((rect.columns - width) / 2),
        y: rect.y + Math.floor((rect.rows - rows) / 2),
        columns: width,
        rows,
      }
      paint(frame, panel, { fg: hex(PALETTE.border), bg: hex(PALETTE.panel) })
      const inner = drawBox(frame.cells, panel, { border: "single", title: ` ${PAUSE_TEXT.title} ` })
      centerText(frame, inner, inner.y, PAUSE_TEXT.subtitle, ink("muted", "panel", { italic: true }))
      drawMenu(frame, inner, inner.y + 2, PAUSE_ITEMS, selected)
      centerText(frame, inner, inner.y + inner.rows - 1, PAUSE_TEXT.hint, ink("muted", "panel"))
    },
    keys(key, ctx) {
      if (!isPress(key)) return false
      const moved = menuMove(key, selected, PAUSE_ITEMS.length)
      if (moved !== null) {
        selected = moved
        return true
      }
      if (isBack(key) || matchesShortcut(key, "p")) {
        selected = 0
        ctx.go({ kind: "playing" })
        return true
      }
      if (isConfirm(key)) {
        const item = PAUSE_ITEMS[selected]
        selected = 0
        if (item !== undefined) choose(item.id, ctx)
        return true
      }
      return false
    },
  }
}

export const pauseMenu: ScreenModule = createPauseMenu()
