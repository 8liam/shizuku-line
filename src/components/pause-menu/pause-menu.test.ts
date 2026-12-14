import assert from "node:assert/strict"
import { test } from "node:test"
import { createFakeContext, mountScreen } from "../shell-kit/shell-kit.testing.ts"
import { createPauseMenu } from "./pause-menu.component.ts"

test("pause menu resumes, opens settings and quits to title", () => {
  const ctx = createFakeContext()
  const { app, wait } = mountScreen(createPauseMenu(), ctx)
  wait(50)
  app.press("enter")
  app.press("down")
  app.press("enter")
  app.press("down")
  app.press("down")
  app.press("enter")
  app.press("escape")
  wait(100)
  assert.deepEqual(ctx.gone, [{ kind: "playing" }, { kind: "settings", back: "pause" }, { kind: "title" }, { kind: "playing" }])
})
