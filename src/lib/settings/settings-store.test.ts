import assert from "node:assert/strict"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { after, test } from "node:test"
import { DEFAULT_GAME_SETTINGS } from "./settings.schema.ts"
import { loadSettings, saveSettings } from "./settings-store.ts"

const dir = mkdtempSync(join(tmpdir(), "shizuku-settings-"))
after(() => rmSync(dir, { recursive: true, force: true }))

test("settings roundtrip through a file", () => {
  const path = join(dir, "nested", "settings.json")
  const next = { ...DEFAULT_GAME_SETTINGS, fov: 90, cowardMode: true }
  assert.equal(saveSettings(next, path), true)
  assert.deepEqual(loadSettings(path), next)
})

test("missing file gives defaults", () => {
  assert.deepEqual(loadSettings(join(dir, "nope.json")), DEFAULT_GAME_SETTINGS)
})

test("invalid file gives defaults", () => {
  const broken = join(dir, "broken.json")
  writeFileSync(broken, "{ not json")
  assert.deepEqual(loadSettings(broken), DEFAULT_GAME_SETTINGS)
  const wrong = join(dir, "wrong.json")
  writeFileSync(wrong, JSON.stringify({ fov: 9000 }))
  assert.deepEqual(loadSettings(wrong), DEFAULT_GAME_SETTINGS)
})

test("save refuses invalid settings without throwing", () => {
  assert.equal(saveSettings({ ...DEFAULT_GAME_SETTINGS, fov: 1 }, join(dir, "bad.json")), false)
})
