import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join } from "node:path"
import { CONFIG_PATH } from "../../game.config.ts"
import { DEFAULT_GAME_SETTINGS, type Settings, settingsSchema } from "./settings.schema.ts"

/** ~/.config/shizuku-line/settings.json */
export function defaultSettingsPath(): string {
  return join(homedir(), CONFIG_PATH.dir, CONFIG_PATH.settings)
}

/** Reads settings. A missing, unreadable or invalid file gives the defaults. Never throws. */
export function loadSettings(path?: string): Settings {
  try {
    const raw: unknown = JSON.parse(readFileSync(path ?? defaultSettingsPath(), "utf8"))
    const parsed = settingsSchema.safeParse(raw)
    return parsed.success ? parsed.data : DEFAULT_GAME_SETTINGS
  } catch {
    return DEFAULT_GAME_SETTINGS
  }
}

/** Writes settings, creating the folder. Returns false when it could not. Never throws. */
export function saveSettings(settings: Settings, path?: string): boolean {
  try {
    const valid = settingsSchema.parse(settings)
    const target = path ?? defaultSettingsPath()
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, `${JSON.stringify(valid, null, 2)}\n`, "utf8")
    return true
  } catch {
    return false
  }
}
