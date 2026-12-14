import assert from "node:assert/strict"
import { test } from "node:test"
import { createFakeContext, mountScreen } from "../shell-kit/shell-kit.testing.ts"
import { createTitleScreen } from "./title-screen.component.ts"

test("title shows the tagline and press start", () => {
  const { text, wait } = mountScreen(createTitleScreen(), createFakeContext())
  wait(100)
  assert.match(text(), /The last tram runs in the rain\./)
  assert.match(text(), /雫線/)
  assert.match(text(), /PRESS START/)
})

test("without a save the menu starts on New game", () => {
  const ctx = createFakeContext(false)
  const { app, text, wait } = mountScreen(createTitleScreen(), ctx)
  wait(50)
  app.press("enter")
  assert.doesNotMatch(text(), /Continue/)
  app.press("enter")
  assert.deepEqual(ctx.calls, ["newGame"])
})

test("menu navigation reaches settings, credits and quit", () => {
  const ctx = createFakeContext(false)
  const { app, wait } = mountScreen(createTitleScreen(), ctx)
  wait(50)
  app.press("enter")
  app.press("down")
  app.press("enter")
  app.press("down")
  app.press("enter")
  app.press("down")
  app.press("enter")
  assert.deepEqual(ctx.gone, [{ kind: "settings", back: "title" }, { kind: "credits" }])
  assert.deepEqual(ctx.calls, ["quit"])
})

test("with a save Continue comes first and continues", () => {
  const ctx = createFakeContext(true)
  const { app, text, wait } = mountScreen(createTitleScreen(), ctx)
  wait(50)
  app.press("enter")
  assert.match(text(), /Continue/)
  app.press("enter")
  assert.deepEqual(ctx.calls, ["continueGame"])
})

test("up wraps to the last item", () => {
  const ctx = createFakeContext(false)
  const { app, wait } = mountScreen(createTitleScreen(), ctx)
  wait(50)
  app.press("enter")
  app.press("up")
  app.press("enter")
  assert.deepEqual(ctx.calls, ["quit"])
})
