import { drawShader, type Frame, matchesShortcut } from "tui"
import type { ScreenModule } from "../../lib/contracts.ts"
import { createFramebuffer, renderFrame, resizeFramebuffer } from "../../lib/engine/index.ts"
import { inputFromFrame } from "../../lib/input/input.ts"
import { LEVELS } from "../../lib/world/levels/levels.ts"
import { drawDialogueBox } from "../dialogue-box/dialogue-box.component.ts"
import { drawHud } from "../hud/hud.component.ts"
import { GAME_SCREEN } from "./game-screen.config.ts"
import type { GameScreenOptions } from "./game-screen.types.ts"

/** The 3D view, HUD and dialogue box, driving the game runner once per drawn frame. */
export function createGameScreen(options: GameScreenOptions): ScreenModule {
  const fb = createFramebuffer(1, 1)

  /** Keeps the framebuffer at the screen's pixel size divided by the resolution scale. */
  const fit = (frame: Frame, scale: number): void => {
    const width = Math.max(1, Math.ceil(frame.rect.columns / scale))
    const height = Math.max(1, Math.ceil((frame.rect.rows * 2) / scale))
    if (fb.width !== width || fb.height !== height) resizeFramebuffer(fb, width, height)
  }

  return {
    view: (frame, ctx) => {
      const runner = options.runner()
      if (runner === null) {
        ctx.go({ kind: "title" })
        return
      }
      const settings = ctx.settings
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
      const width = fb.width
      const pixels = fb.pixels
      drawShader(frame, frame.rect, (x, y) => pixels[Math.floor(y / scale) * width + Math.floor(x / scale)] ?? 0)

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
    },
    keys: (key, ctx) => {
      if (key.event === "release") return false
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
