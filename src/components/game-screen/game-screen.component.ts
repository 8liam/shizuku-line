import { type Frame, matchesShortcut, text, widthOf } from "tui"
import type { ScreenModule } from "../../lib/contracts.ts"
import { createFramebuffer, drawFramebuffer, renderFrame, resizeFramebuffer } from "../../lib/engine/index.ts"
import { inputFromFrame } from "../../lib/input/input.ts"
import { LEVELS } from "../../lib/world/levels/levels.ts"
import { drawDialogueBox } from "../dialogue-box/dialogue-box.component.ts"
import { drawHud } from "../hud/hud.component.ts"
import { GAME_SCREEN, HELD_KEYS_TIP } from "./game-screen.config.ts"
import type { GameScreenOptions } from "./game-screen.types.ts"

/** The 3D view, HUD and dialogue box, driving the game runner once per drawn frame. */
export function createGameScreen(options: GameScreenOptions): ScreenModule {
  let fb = createFramebuffer(1, 1)
  let played = 0

  /** Terminals without the kitty keyboard protocol never send releases; say so once. */
  const drawTip = (frame: Frame): void => {
    if (options.reportsReleases || played < HELD_KEYS_TIP.afterSeconds || played > HELD_KEYS_TIP.afterSeconds + HELD_KEYS_TIP.forSeconds) return
    const x = Math.max(0, frame.rect.columns - widthOf(HELD_KEYS_TIP.text) - 1)
    text(frame, x, frame.rect.rows - 1, HELD_KEYS_TIP.text, frame.theme.muted)
  }

  /** Keeps the framebuffer at the screen's pixel size divided by the resolution scale. */
  const fit = (frame: Frame, scale: number): void => {
    fb = resizeFramebuffer(fb, Math.ceil(frame.rect.columns / scale), Math.ceil((frame.rect.rows * 2) / scale))
  }

  return {
    view: (frame, ctx) => {
      const runner = options.runner()
      if (runner === null) {
        ctx.go({ kind: "title" })
        return
      }
      const settings = ctx.settings
      played += frame.delta / 1000
      runner.update(frame.delta / 1000, inputFromFrame(frame))
      const scale = settings.resolutionScale
      fit(frame, scale)
      renderFrame(fb, runner.view(), {
        fov: settings.fov,
        dither: settings.dither,
        wobble: settings.wobble,
        scanlines: settings.scanlines,
        brightness: settings.brightness,
      })
      drawFramebuffer(frame, frame.rect, fb)

      const snapshot = runner.snapshot()
      const level = LEVELS[runner.level]
      const focus = runner.focus()
      drawHud(frame, frame.rect, {
        speed: runner.session.player.speed,
        showSpeed: settings.showSpeed,
        stamps: snapshot.stamps,
        holding: snapshot.holding,
        objective: snapshot.objective,
        prompt: focus?.prompt ?? null,
        levelName: level.name,
        levelNameJp: level.nameJp,
        card: runner.overlay()?.card ?? null,
      })
      const line = runner.dialogue.state()
      if (line !== null) {
        const { columns, rows } = frame.rect
        const margin = GAME_SCREEN.dialogueMargin
        const height = Math.min(GAME_SCREEN.dialogueRows, rows)
        drawDialogueBox(frame, { x: margin, y: rows - height - 1, columns: Math.max(1, columns - margin * 2), rows: height }, line)
      }
      drawTip(frame)
    },
    keys: (key, ctx) => {
      // Held keys repeat; one press is one action, so a held F cannot skip a whole conversation.
      if (key.event === "release" || key.event === "repeat") return false
      const runner = options.runner()
      if (runner === null) return false
      if (GAME_SCREEN.interactKeys.some((k) => matchesShortcut(key, k))) {
        runner.interact()
        return true
      }
      if (GAME_SCREEN.pauseKeys.some((k) => matchesShortcut(key, k))) {
        ctx.go({ kind: "paused" })
        return true
      }
      return false
    },
  }
}
