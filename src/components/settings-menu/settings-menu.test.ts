import assert from "node:assert/strict"
import { test } from "node:test"
import { DEFAULT_GAME_SETTINGS, type Settings } from "../../lib/settings/settings.schema.ts"
import { createFakeContext, mountScreen } from "../shell-kit/shell-kit.testing.ts"
import { createSettingsMenu } from "./settings-menu.component.ts"
import { SETTINGS_ROWS } from "./settings-menu.config.ts"

function mount(back: "title" | "pause" = "title") {
  const saved: Settings[] = []
  const ctx = createFakeContext()
  const screen = createSettingsMenu(back, { save: (settings) => saved.push(settings) > 0 })
  const mounted = mountScreen(screen, ctx)
  mounted.wait(50)
  return { ...mounted, ctx, saved }
}

test("every schema field has a row", () => {
  const keys = new Set(SETTINGS_ROWS.flatMap((row) => ("key" in row ? [row.key] : [])))
  assert.deepEqual([...keys].sort(), Object.keys(DEFAULT_GAME_SETTINGS).sort())
})

test("right raises the field of view and left lowers it", () => {
  const { app, ctx, text } = mount()
  app.press("right")
  assert.equal(ctx.settings.fov, DEFAULT_GAME_SETTINGS.fov + 5)
  app.press("left")
  app.press("left")
  assert.equal(ctx.settings.fov, DEFAULT_GAME_SETTINGS.fov - 5)
  assert.match(text(), /How much of the tram you are willing to see\./)
})

test("toggles flip and coward mode has its joke", () => {
  const { app, ctx, text } = mount()
  const index = SETTINGS_ROWS.findIndex((row) => "key" in row && row.key === "cowardMode")
  for (let step = 0; step < index; step++) app.press("down")
  app.press("right")
  assert.equal(ctx.settings.cowardMode, true)
  assert.match(text(), /Replaces faces with a polite card\. No one will know\./)
})

test("locked rows do not change and flash LOCKED", () => {
  const { app, ctx, text, wait } = mount()
  const before = ctx.settings
  app.press("up")
  assert.match(text(), /Bhop speed clamp/)
  app.press("right")
  wait(33)
  assert.equal(ctx.settings, before)
  assert.match(text(), /LOCKED/)
  app.press("up")
  app.press("left")
  wait(33)
  assert.equal(ctx.settings, before)
  assert.match(text(), /Movement is not a setting\. It is a lifestyle\./)
  wait(1000)
  assert.doesNotMatch(text(), /LOCKED/)
})

test("values stay inside the schema", () => {
  const { app, ctx } = mount()
  for (let step = 0; step < 40; step++) app.press("right")
  assert.equal(ctx.settings.fov, 110)
})

test("esc saves and goes back", () => {
  const title = mount("title")
  title.app.press("right")
  title.app.press("escape")
  title.wait(100)
  assert.equal(title.saved.length, 1)
  assert.equal(title.saved[0]?.fov, DEFAULT_GAME_SETTINGS.fov + 5)
  assert.deepEqual(title.ctx.gone, [{ kind: "title" }])
  const pause = mount("pause")
  pause.app.press("escape")
  pause.wait(100)
  assert.deepEqual(pause.ctx.gone, [{ kind: "paused" }])
})
