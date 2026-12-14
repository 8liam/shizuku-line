import assert from "node:assert/strict"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { createTestApp } from "tui"
import { createShell } from "./app.ts"
import { DEFAULT_GAME_SETTINGS } from "./lib/settings/settings.schema.ts"

function shellApp() {
  const savePath = join(mkdtempSync(join(tmpdir(), "shizuku-")), "save.json")
  const shell = createShell({ quit: () => undefined, settings: DEFAULT_GAME_SETTINGS, savePath, bell: () => undefined })
  return createTestApp({ columns: 80, rows: 24, fps: 30, view: (f) => shell.view(f), keys: (k) => shell.keys(k) })
}

test("boot skips to the title, and new game starts the prologue", () => {
  const app = shellApp()
  app.press("enter")
  app.advance(3000)
  assert.match(app.screen().join("\n"), /New game/i)
  for (let i = 0; i < 6 && !app.screen().join("\n").includes("3-chome"); i++) {
    app.press("down")
    app.press("up")
    app.press("enter")
    app.advance(200)
  }
  assert.match(app.screen().join("\n"), /3-chome/i)
})
