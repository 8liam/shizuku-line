import { type Frame, type Key, matchesShortcut, text } from "tui"
import type { Screen, ScreenContext, ScreenModule } from "./lib/contracts.ts"
import { DEFAULT_GAME_SETTINGS, type Settings } from "./lib/settings/settings.schema.ts"

/** Placeholder for a screen that is not wired yet. */
function placeholder(name: string): ScreenModule {
  return {
    view: (frame) => {
      text(frame, 2, 1, `[${name}] not built yet. Esc goes to title, q quits.`)
    },
    keys: (key, ctx) => {
      if (matchesShortcut(key, "escape")) {
        ctx.go({ kind: "title" })
        return true
      }
      return false
    },
  }
}

const SCREENS: Record<Screen["kind"], ScreenModule> = {
  boot: placeholder("boot"),
  title: placeholder("title"),
  settings: placeholder("settings"),
  playing: placeholder("playing"),
  paused: placeholder("paused"),
  "game-over": placeholder("game-over"),
  ending: placeholder("ending"),
  credits: placeholder("credits"),
}

export interface AppShell {
  view(frame: Frame): void
  keys(key: Key): boolean
}

export function createShell(quit: () => void): AppShell {
  let screen: Screen = { kind: "boot" }
  let settings: Settings = DEFAULT_GAME_SETTINGS
  const ctx: ScreenContext = {
    get settings() {
      return settings
    },
    setSettings: (next) => {
      settings = next
    },
    go: (next) => {
      screen = next
    },
    hasSave: false,
    newGame: () => {
      screen = { kind: "playing" }
    },
    continueGame: () => {
      screen = { kind: "playing" }
    },
    quit,
  }
  return {
    view: (frame) => SCREENS[screen.kind].view(frame, ctx),
    keys: (key) => {
      if (SCREENS[screen.kind].keys?.(key, ctx) === true) return true
      if (matchesShortcut(key, "q")) {
        quit()
        return true
      }
      return false
    },
  }
}
