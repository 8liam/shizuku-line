import { drawShader, matchesShortcut, type StyleInput, truncate } from "tui"
import type { ScreenModule } from "../../lib/contracts.ts"
import { centerText, isBack } from "../shell-kit/shell-kit.component.ts"
import { PALETTE, RAIN } from "../shell-kit/shell-kit.config.ts"
import { createEntryClock, hex, isPress, mix, rainAt } from "../shell-kit/shell-kit.utils.ts"
import { CREDITS, CREDITS_LOOK } from "./credits-screen.config.ts"
import type { CreditLine } from "./credits-screen.types.ts"

function styleOf(line: CreditLine): StyleInput {
  const bg = hex(PALETTE.void)
  switch (line.style) {
    case "title":
      return { fg: hex(PALETTE.cream), bg, bold: true }
    case "heading":
      return { fg: hex(PALETTE.sodium), bg }
    case "name":
      return { fg: hex(PALETTE.text), bg }
    case "note":
      return { fg: hex(PALETTE.tram), bg, italic: true }
    case "gap":
      return { bg }
  }
}

/** Credits rolling up through the rain. Loops until Esc. */
export function createCreditsScreen(): ScreenModule {
  const clock = createEntryClock()
  return {
    view(frame) {
      clock.enter(frame.time)
      const rect = frame.rect
      const height = rect.rows * 2
      drawShader(frame, rect, (x, y, time) =>
        mix(PALETTE.void, RAIN.colour, rainAt(x, y, height, time, CREDITS_LOOK.rainColumns) * CREDITS_LOOK.rainAmount),
      )
      const cycle = rect.rows + CREDITS.length + CREDITS_LOOK.tail
      const scrolled = Math.floor((clock.since(frame.time) / 1000) * CREDITS_LOOK.speed) % cycle
      CREDITS.forEach((line, index) => {
        const y = rect.y + rect.rows - 1 - scrolled + index
        if (y < rect.y || y >= rect.y + rect.rows - 1 || line.style === "gap") return
        centerText(frame, rect, y, ` ${truncate(line.text, rect.columns - 4)} `, styleOf(line))
      })
      centerText(frame, rect, rect.y + rect.rows - 1, ` ${CREDITS_LOOK.hint} `, { fg: hex(PALETTE.muted), bg: hex(PALETTE.void) })
    },
    keys(key, ctx) {
      if (!isPress(key)) return false
      if (isBack(key) || matchesShortcut(key, "enter")) {
        ctx.go({ kind: "title" })
        return true
      }
      return false
    },
  }
}

export const creditsScreen: ScreenModule = createCreditsScreen()
