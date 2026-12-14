import assert from "node:assert/strict"
import { test } from "node:test"
import { createFakeContext, mountScreen } from "../shell-kit/shell-kit.testing.ts"
import { createCreditsScreen } from "../credits-screen/credits-screen.component.ts"
import { createEndingScreen } from "./ending-screen.component.ts"

test("true ending shows the ticket and goes to credits", () => {
  const ctx = createFakeContext()
  const { app, text, wait } = mountScreen(createEndingScreen("true"), ctx)
  wait(50)
  app.press("enter")
  wait(50)
  assert.match(text(), /four stamps/)
  assert.match(text(), /\[済\] \[済\] \[済\] \[済\]/)
  app.press("enter")
  assert.deepEqual(ctx.gone, [{ kind: "credits" }])
})

test("stay ending has no ticket", () => {
  const { app, text, wait } = mountScreen(createEndingScreen("stay"), createFakeContext())
  wait(50)
  app.press("enter")
  wait(50)
  assert.match(text(), /you keep riding/)
  assert.doesNotMatch(text(), /済/)
})

test("credits roll and esc returns to title", () => {
  const ctx = createFakeContext()
  const { app, text, wait } = mountScreen(createCreditsScreen(), ctx)
  let seen = ""
  for (let step = 0; step < 30; step++) {
    wait(500)
    seen += text()
  }
  assert.match(seen, /@unsurf\/cs-movement/)
  assert.match(seen, /No trams were harmed/)
  app.press("escape")
  wait(100)
  assert.deepEqual(ctx.gone, [{ kind: "title" }])
})
