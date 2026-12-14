import { drawShader } from "tui"
import type { ScreenContext, ScreenModule } from "../../lib/contracts.ts"
import { centerText, drawMenu, isConfirm, menuMove } from "../shell-kit/shell-kit.component.ts"
import { PALETTE } from "../shell-kit/shell-kit.config.ts"
import { clamp01, createEntryClock, hash2, hex, ink, isPress, mix } from "../shell-kit/shell-kit.utils.ts"
import { GAME_OVER_ITEMS, GAME_OVER_LOOK, GAME_OVER_TEXT } from "./game-over-screen.config.ts"
import type { GameOverItemId } from "./game-over-screen.types.ts"

function choose(id: GameOverItemId, ctx: ScreenContext): void {
  if (id === "retry") ctx.continueGame()
  else ctx.go({ kind: "title" })
}

export function createGameOverScreen(): ScreenModule {
  const clock = createEntryClock()
  let selected = 0
  let ready = false
  return {
    view(frame) {
      if (clock.enter(frame.time)) selected = 0
      ready = clock.since(frame.time) >= GAME_OVER_LOOK.menuDelayMs
      const rect = frame.rect
      const height = rect.rows * 2
      drawShader(frame, rect, (x, y, time) => {
        const vignette = clamp01(1 - Math.hypot(x / rect.columns - 0.5, (y / height - 0.5) * 0.8) * 1.6)
        let colour = mix(GAME_OVER_LOOK.dark, GAME_OVER_LOOK.blood, vignette)
        if (hash2(x, 41) < GAME_OVER_LOOK.dripColumns) {
          const reach = (time * GAME_OVER_LOOK.dripSpeed * (0.5 + hash2(x, 2)) + hash2(x, 8) * 0.3) * height
          if (y < reach) colour = mix(colour, GAME_OVER_LOOK.blood, 0.8)
        }
        const grain = hash2(x + Math.floor(time * GAME_OVER_LOOK.grainHz) * 131, y) * GAME_OVER_LOOK.noise
        return mix(colour, PALETTE.text, grain)
      })
      const middle = rect.y + Math.floor(rect.rows / 2) - 3
      centerText(frame, rect, middle, ` ${GAME_OVER_TEXT.line} `, { fg: hex(PALETTE.cream), bg: hex(GAME_OVER_LOOK.dark), bold: true })
      centerText(frame, rect, middle + 1, ` ${GAME_OVER_TEXT.jp} `, { fg: hex(PALETTE.red), bg: hex(GAME_OVER_LOOK.dark) })
      if (ready) {
        drawMenu(frame, rect, middle + 4, GAME_OVER_ITEMS, selected)
        centerText(frame, rect, rect.y + rect.rows - 1, ` ${GAME_OVER_TEXT.hint} `, ink("muted", "void"))
      }
    },
    keys(key, ctx) {
      if (!isPress(key) || !ready) return false
      const moved = menuMove(key, selected, GAME_OVER_ITEMS.length)
      if (moved !== null) {
        selected = moved
        return true
      }
      if (isConfirm(key)) {
        const item = GAME_OVER_ITEMS[selected]
        if (item !== undefined) choose(item.id, ctx)
        return true
      }
      return false
    },
  }
}

export const gameOverScreen: ScreenModule = createGameOverScreen()
