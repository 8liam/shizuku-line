import { createTestApp } from "tui"
import type { Screen, ScreenContext, ScreenModule } from "../../lib/contracts.ts"
import { DEFAULT_GAME_SETTINGS, type Settings } from "../../lib/settings/settings.schema.ts"

export type ContextCall = "newGame" | "continueGame" | "quit"

/** A ScreenContext that records what screens ask it to do. */
export interface FakeContext extends ScreenContext {
  readonly gone: Screen[]
  readonly calls: ContextCall[]
}

export function createFakeContext(hasSave = false, settings: Settings = DEFAULT_GAME_SETTINGS): FakeContext {
  let current = settings
  const gone: Screen[] = []
  const calls: ContextCall[] = []
  return {
    get settings() {
      return current
    },
    setSettings: (next) => {
      current = next
    },
    go: (next) => {
      gone.push(next)
    },
    hasSave,
    newGame: () => calls.push("newGame"),
    continueGame: () => calls.push("continueGame"),
    quit: () => calls.push("quit"),
    gone,
    calls,
  }
}

/** Mounts one screen in an 80x24 test app at 30 fps. */
export function mountScreen(screen: ScreenModule, ctx: ScreenContext, columns = 80, rows = 24) {
  const app = createTestApp({
    columns,
    rows,
    fps: 30,
    view: (frame) => screen.view(frame, ctx),
    keys: (key) => screen.keys?.(key, ctx) ?? false,
  })
  return {
    app,
    text: () => app.screen().join("\n"),
    /** Advances the clock frame by frame. */
    wait(ms: number) {
      for (let spent = 0; spent < ms; spent += 33) app.advance(33)
    },
  }
}
