import { drawShader, type Frame, paint, type Rect, text, truncate, widthOf } from "tui"
import type { EndingId, ScreenModule } from "../../lib/contracts.ts"
import { centerText, isConfirm } from "../shell-kit/shell-kit.component.ts"
import { PALETTE, RAIN } from "../shell-kit/shell-kit.config.ts"
import { clamp01, createEntryClock, hex, isPress, mix, rainAt } from "../shell-kit/shell-kit.utils.ts"
import { ENDING_LOOK, ENDING_SCRIPTS, ENDING_TEXT } from "./ending-screen.config.ts"
import type { EndingScript } from "./ending-screen.types.ts"

function drawSky(frame: Frame, rect: Rect, script: EndingScript, seconds: number): void {
  const height = rect.rows * 2
  drawShader(frame, rect, (x, y, time) => {
    const v = y / height
    if (script.sky === "dawn") {
      const rise = clamp01(seconds / ENDING_LOOK.sunriseSeconds)
      const sky = mix(ENDING_LOOK.dawnTop, ENDING_LOOK.dawnLow, v * (0.4 + rise * 0.6))
      const sun = Math.hypot((x - rect.columns * 0.7) / height, v - (0.95 - rise * 0.2))
      return mix(sky, ENDING_LOOK.sun, clamp01(1 - sun * 4) * rise)
    }
    const sky = mix(ENDING_LOOK.rainTop, ENDING_LOOK.rainLow, v)
    const band = Math.abs(v - 0.62) < 0.05 && Math.floor((x + time * 6) / 5) % 3 !== 0
    const lit = band ? mix(sky, ENDING_LOOK.tramWindow, 0.35) : sky
    return mix(lit, RAIN.colour, rainAt(x, y, height, time, ENDING_LOOK.rainColumns) * 0.4)
  })
}

function drawTicket(frame: Frame, rect: Rect, top: number): void {
  const width = Math.min(rect.columns - 2, ENDING_LOOK.ticketWidth)
  const box: Rect = { x: rect.x + Math.floor((rect.columns - width) / 2), y: top, columns: width, rows: 4 }
  const paper = { fg: hex(ENDING_LOOK.ticketInk), bg: hex(ENDING_LOOK.ticketBg) }
  paint(frame, box, paper)
  centerText(frame, box, top, truncate(ENDING_TEXT.ticketTitle, width), { ...paper, bold: true })
  centerText(frame, box, top + 1, truncate(ENDING_TEXT.ticketLine, width), paper)
  const stamps = Array.from({ length: 4 }, () => ENDING_TEXT.stamp).join(" ")
  const x = box.x + Math.max(0, Math.floor((width - widthOf(stamps)) / 2))
  text(frame, x, top + 2, stamps, { fg: hex(ENDING_LOOK.stampInk), bg: hex(ENDING_LOOK.ticketBg), bold: true }, box)
}

/** An ending card: the scene, the epilogue line by line, then credits. */
export function createEndingScreen(ending: EndingId): ScreenModule {
  const script: EndingScript = ENDING_SCRIPTS[ending]
  const clock = createEntryClock()
  let reveal = 0
  const total = script.lines.length * ENDING_LOOK.lineMs

  return {
    view(frame) {
      if (clock.enter(frame.time)) reveal = 0
      const rect = frame.rect
      const elapsed = clock.since(frame.time) + reveal
      drawSky(frame, rect, script, elapsed / 1000)
      const textBg = hex(script.sky === "dawn" ? ENDING_LOOK.dawnTop : PALETTE.void)
      let row = rect.y + 1
      centerText(frame, rect, row, ` ${script.title} `, { fg: hex(PALETTE.cream), bg: textBg, bold: true })
      centerText(frame, rect, row + 1, ` ${script.titleJp} `, { fg: hex(PALETTE.sodium), bg: textBg })
      row += 3
      script.lines.forEach((line, index) => {
        const into = elapsed - index * ENDING_LOOK.lineMs
        if (into <= 0) return
        const fade = clamp01(into / ENDING_LOOK.fadeMs)
        const fg = hex(mix(PALETTE.void, PALETTE.text, fade))
        centerText(frame, rect, row + index, ` ${truncate(line, rect.columns - 4)} `, { fg, bg: hex(PALETTE.void) })
      })
      if (script.ticket && elapsed >= total - ENDING_LOOK.lineMs) {
        drawTicket(frame, rect, row + script.lines.length + 1)
      }
      const hint = elapsed >= total ? ENDING_TEXT.continue : ENDING_TEXT.skip
      centerText(frame, rect, rect.y + rect.rows - 1, ` ${hint} `, { fg: hex(PALETTE.muted), bg: hex(PALETTE.void) })
    },
    keys(key, ctx) {
      if (!isPress(key) || !isConfirm(key)) return false
      const elapsed = clock.since(clock.last) + reveal
      if (elapsed < total) reveal += total - elapsed
      else ctx.go({ kind: "credits" })
      return true
    },
  }
}

export const endingScreens: Readonly<Record<EndingId, ScreenModule>> = {
  true: createEndingScreen("true"),
  stay: createEndingScreen("stay"),
}

/** The true ending. Use `endingScreens[screen.ending]` to route by Screen. */
export const endingScreen: ScreenModule = endingScreens.true
