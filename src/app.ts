import { rmSync } from "node:fs"
import { type Frame, type Key } from "tui"
import { createBootScreen } from "./components/boot-screen/boot-screen.component.ts"
import { creditsScreen } from "./components/credits-screen/credits-screen.component.ts"
import { endingScreens } from "./components/ending-screen/ending-screen.component.ts"
import { createGameScreen } from "./components/game-screen/game-screen.component.ts"
import { gameOverScreen } from "./components/game-over-screen/game-over-screen.component.ts"
import { pauseMenu } from "./components/pause-menu/pause-menu.component.ts"
import { settingsMenus } from "./components/settings-menu/settings-menu.component.ts"
import { titleScreen } from "./components/title-screen/title-screen.component.ts"
import type { Screen, ScreenContext, ScreenModule } from "./lib/contracts.ts"
import { createGameRunner } from "./lib/game/game-runner.ts"
import type { GameRunner } from "./lib/game/game-runner.types.ts"
import type { Settings } from "./lib/settings/settings.schema.ts"
import { RUNNER } from "./lib/game/game-runner.config.ts"
import { defaultSavePath, loadSave, writeSave } from "./lib/story/save.ts"
import { reportsKeyReleases } from "./utils/terminal.ts"

export interface AppShell {
  view(frame: Frame): void
  keys(key: Key): boolean
}

export interface ShellOptions {
  readonly quit: () => void
  readonly settings: Settings
  /** Where progress is saved. Tests pass a temp path. */
  readonly savePath?: string
  /** Rings the terminal bell. */
  readonly bell?: () => void
  /** The terminal reports key releases. Defaults to a guess from the environment. */
  readonly reportsReleases?: boolean
}

/** Routes between screens and owns the running game. */
export function createShell(options: ShellOptions): AppShell {
  const savePath = options.savePath ?? defaultSavePath()
  const bell = options.bell ?? (() => process.stdout.write(RUNNER.bell))
  let screen: Screen = { kind: "boot" }
  let settings = options.settings
  let runner: GameRunner | null = null
  let saved = loadSave(savePath) !== null

  const start = (fresh: boolean): void => {
    if (fresh) {
      rmSync(savePath, { force: true })
      saved = false
    }
    runner = createGameRunner({
      save: fresh ? null : loadSave(savePath),
      settings: () => settings,
      hooks: {
        bell,
        save: (data) => {
          saved = writeSave(data, savePath) || saved
        },
        clearSave: () => {
          rmSync(savePath, { force: true })
          saved = false
        },
        gameOver: () => {
          screen = { kind: "game-over" }
        },
        ending: (ending) => {
          screen = { kind: "ending", ending }
        },
      },
    })
    screen = { kind: "playing" }
  }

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
    get hasSave() {
      return saved
    },
    newGame: () => start(true),
    continueGame: () => {
      if (screen.kind === "game-over" && runner !== null) {
        runner.retry()
        screen = { kind: "playing" }
        return
      }
      start(false)
    },
    quit: options.quit,
  }

  const boot = createBootScreen({ bell: () => (settings.bell ? bell() : undefined) })
  const game = createGameScreen({
    runner: () => runner,
    reportsReleases: options.reportsReleases ?? reportsKeyReleases(process.env),
  })

  const moduleFor = (current: Screen): ScreenModule => {
    switch (current.kind) {
      case "boot":
        return boot
      case "title":
        return titleScreen
      case "settings":
        return settingsMenus[current.back]
      case "playing":
        return game
      case "paused":
        return pauseMenu
      case "game-over":
        return gameOverScreen
      case "ending":
        return endingScreens[current.ending]
      case "credits":
        return creditsScreen
    }
  }

  return {
    view: (frame) => moduleFor(screen).view(frame, ctx),
    keys: (key) => moduleFor(screen).keys?.(key, ctx) === true,
  }
}
