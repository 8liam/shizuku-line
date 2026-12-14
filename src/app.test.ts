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
  assert.match(app.screen().join("\n"), /The last tram runs in the rain/)
  app.press("enter")
  app.advance(200)
  assert.match(app.screen().join("\n"), /New game/i)
  app.press("enter")
  app.advance(500)
  assert.match(app.screen().join("\n"), /3-chome/i)
})

test("the game screen draws the 3D view and HUD and keeps running for 10 seconds", () => {
  const app = shellApp()
  app.press("enter")
  app.advance(3000)
  app.press("enter")
  app.advance(200)
  app.press("enter")
  for (let i = 0; i < 300; i++) app.advance(1000 / 30)
  const screen = app.screen().join("\n")
  assert.match(screen, /▀/)
  assert.ok(screen.length > 0)
})
