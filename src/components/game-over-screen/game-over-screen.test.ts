import assert from "node:assert/strict"
import { test } from "node:test"
import { createFakeContext, mountScreen } from "../shell-kit/shell-kit.testing.ts"
import { createGameOverScreen } from "./game-over-screen.component.ts"

test("game over says the line, then retry continues", () => {
  const ctx = createFakeContext()
  const { app, text, wait } = mountScreen(createGameOverScreen(), ctx)
  wait(50)
  assert.match(text(), /You will ride the Shizuku Line forever\./)
  app.press("enter")
  assert.deepEqual(ctx.calls, [])
  wait(1000)
  app.press("enter")
  assert.deepEqual(ctx.calls, ["continueGame"])
  app.press("down")
  app.press("enter")
  assert.deepEqual(ctx.gone, [{ kind: "title" }])
})
