import { drawShader, type Frame, type Rect } from "tui"
import type { ScreenContext, ScreenModule } from "../../lib/contracts.ts"
import { centerText, drawMenu, isBack, isConfirm, menuMove, paintNight } from "../shell-kit/shell-kit.component.ts"
import { PALETTE, RAIN } from "../shell-kit/shell-kit.config.ts"
import type { MenuItem } from "../shell-kit/shell-kit.types.ts"
import { blockMask, blockScale, clamp01, hex, ink, isPress, mix, rainAt } from "../shell-kit/shell-kit.utils.ts"
import { TITLE_ITEMS, TITLE_LOOK, TITLE_TEXT } from "./title-screen.config.ts"
import type { TitleItemId, TitlePhase } from "./title-screen.types.ts"

/** Menu rows for this context: Continue only shows with a save. */
export function titleItems(hasSave: boolean): readonly MenuItem<TitleItemId>[] {
  return TITLE_ITEMS.filter((item) => item.id !== "continue" || hasSave)
}

/** Rainy night at a tram stop, with the title burned into the sky. */
function drawBackdrop(frame: Frame, rect: Rect): { logoBottomRow: number } {
  const width = rect.columns
  const height = rect.rows * 2
  const scale = blockScale(TITLE_TEXT.title, Math.floor(width * 0.92), TITLE_LOOK.maxScale)
  const mask = blockMask(TITLE_TEXT.title, scale)
  const left = Math.floor((width - mask.width) / 2)
  const top = Math.max(1, Math.floor(height * TITLE_LOOK.logoTop))
  const sign = TITLE_LOOK.sign
  const signX = width * sign.x
  const horizon = height * TITLE_LOOK.horizon
  drawShader(frame, rect, (x, y, time) => {
    const flicker = 0.85 + 0.15 * Math.sin(time * TITLE_LOOK.flickerHz) * Math.sin(time * 2.3)
    const ny = y / height
    // Below the horizon the road mirrors the sky above it, rippled.
    const mirror = y > horizon
    const sy = mirror ? horizon - (y - horizon) * 1.6 + Math.sin(y * 0.9 + time * 3) * 1.2 : y
    const sx = mirror ? x + Math.sin(y * 1.7 + time * 2) * 1.5 : x
    let colour = mix(TITLE_LOOK.skyTop, TITLE_LOOK.skyLow, clamp01(sy / horizon))
    const dx = (sx - signX) / height
    const signTop = height * sign.top
    const signBottom = height * sign.bottom
    const dy = sy < signTop ? (sy - signTop) / height : sy > signBottom ? (sy - signBottom) / height : 0
    const reach = Math.hypot(Math.max(0, Math.abs(dx) - sign.halfWidth * 0.6), dy)
    colour = mix(colour, TITLE_LOOK.signGlow, clamp01(1 - reach / TITLE_LOOK.glowReach) ** 2 * 0.55 * flicker)
    const onSign = Math.abs(dx) < sign.halfWidth * 0.6 && sy >= signTop && sy <= signBottom
    const onPole = Math.abs(sx - signX) / width < sign.pole && sy > signBottom && sy < horizon
    if (onSign) colour = mix(colour, TITLE_LOOK.signFace, 0.9 * flicker)
    if (onPole) colour = mix(colour, PALETTE.panelHi, 0.9)
    // A tram's lit windows far off on the horizon.
    if (Math.abs(sy - horizon + 2) < 1.2 && Math.floor(sx / 3) % 2 === 0 && sx > width * 0.1 && sx < width * 0.45) {
      colour = mix(colour, TITLE_LOOK.windows, 0.35)
    }
    if (mirror) colour = mix(TITLE_LOOK.ground, colour, 0.45)
    const drop = rainAt(x, y, height, time, TITLE_LOOK.rainColumns)
    if (drop > 0) colour = mix(colour, RAIN.colour, drop * (mirror ? 0.25 : 0.45))
    if (!mirror && mask.lit(x - left, y - top)) {
      const shade = clamp01((y - top) / Math.max(1, mask.height))
      colour = mix(TITLE_LOOK.logoTop1, TITLE_LOOK.logoTop2, shade)
    }
    return mix(colour, PALETTE.void, ny > 0.97 ? 0.5 : 0)
  })
  return { logoBottomRow: rect.y + Math.ceil((top + mask.height) / 2) }
}

export function createTitleScreen(): ScreenModule {
  let phase: TitlePhase = "press"
  let selected = 0

  function choose(id: TitleItemId, ctx: ScreenContext): void {
    switch (id) {
      case "continue":
        ctx.continueGame()
        return
      case "new":
        ctx.newGame()
        return
      case "settings":
        ctx.go({ kind: "settings", back: "title" })
        return
      case "credits":
        ctx.go({ kind: "credits" })
        return
      case "quit":
        ctx.quit()
        return
    }
  }

  return {
    view(frame, ctx) {
      paintNight(frame)
      const rect = frame.rect
      const { logoBottomRow } = drawBackdrop(frame, rect)
      const items = titleItems(ctx.hasSave)
      selected = Math.min(selected, items.length - 1)
      centerText(frame, rect, logoBottomRow + 1, ` ${TITLE_TEXT.jp} `, ink("sodium", "night", { bold: true }))
      centerText(frame, rect, logoBottomRow + 2, ` ${TITLE_TEXT.tagline} `, ink("text", "night", { italic: true }))
      const bottom = rect.y + rect.rows - 1
      if (phase === "press") {
        const lit = Math.floor(frame.time / TITLE_LOOK.blinkMs) % 2 === 0
        if (lit) centerText(frame, rect, rect.y + Math.floor(rect.rows * 0.72), ` ${TITLE_TEXT.press} `, ink("cream", "night", { bold: true }))
      } else {
        const top = Math.max(logoBottomRow + 4, rect.y + Math.floor((rect.rows - items.length) / 2) + 2)
        drawMenu(frame, rect, top, items, selected)
        centerText(frame, rect, bottom, ` ${TITLE_TEXT.hint} `, { fg: hex(PALETTE.muted), bg: hex(PALETTE.void) })
      }
      if (phase === "press") centerText(frame, rect, bottom, ` ${TITLE_TEXT.footer} `, { fg: hex(PALETTE.muted), bg: hex(PALETTE.void) })
    },
    keys(key, ctx) {
      if (!isPress(key)) return false
      if (phase === "press") {
        if (key.name === "char" || isConfirm(key) || isBack(key)) {
          phase = "menu"
          return true
        }
        return false
      }
      const items = titleItems(ctx.hasSave)
      const moved = menuMove(key, selected, items.length)
      if (moved !== null) {
        selected = moved
        return true
      }
      if (isConfirm(key)) {
        const item = items[selected]
        if (item !== undefined) choose(item.id, ctx)
        return true
      }
      if (isBack(key)) {
        phase = "press"
        return true
      }
      return false
    },
  }
}

export const titleScreen: ScreenModule = createTitleScreen()
