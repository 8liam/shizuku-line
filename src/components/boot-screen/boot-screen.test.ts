import assert from "node:assert/strict"
import { test } from "node:test"
import { createFakeContext, mountScreen } from "../shell-kit/shell-kit.testing.ts"
import { BOOT_TOTAL_MS, bootPosition, createBootScreen } from "./boot-screen.component.ts"

test("boot runs its cards and reaches the title", () => {
  let bells = 0
  const ctx = createFakeContext()
  const { wait, text } = mountScreen(createBootScreen({ bell: () => bells++ }), ctx)
  wait(BOOT_CARDS_MID("memory"))
  assert.match(text(), /slot 1 is damp\./)
  assert.match(text(), /Continue anyway\?/)
  assert.doesNotMatch(text(), /Sony|PlayStation/i)
  wait(BOOT_TOTAL_MS)
  assert.deepEqual(ctx.gone, [{ kind: "title" }])
  assert.equal(bells, 1)
})

test("enter skips the whole boot", () => {
  const ctx = createFakeContext()
  const { app, wait } = mountScreen(createBootScreen({ bell: () => undefined }), ctx)
  wait(100)
  app.press("enter")
  assert.deepEqual(ctx.gone, [{ kind: "title" }])
})

test("any key skips one card at a time", () => {
  const ctx = createFakeContext()
  const { app, wait, text } = mountScreen(createBootScreen({ bell: () => undefined }), ctx)
  wait(100)
  app.press("x")
  app.press("x")
  app.press("x")
  wait(100)
  assert.match(text(), /MEMORY CARD/)
  app.press("x")
  wait(100)
  assert.match(text(), /AMAGIRI SOFT/)
  app.press("x")
  wait(100)
  assert.deepEqual(ctx.gone, [{ kind: "title" }])
})

test("no bell when the setting is off", () => {
  let bells = 0
  const ctx = createFakeContext(false, { ...createFakeContext().settings, bell: false })
  const { wait } = mountScreen(createBootScreen({ bell: () => bells++ }), ctx)
  wait(500)
  assert.equal(bells, 0)
})

function BOOT_CARDS_MID(card: string): number {
  for (let ms = 0; ms < BOOT_TOTAL_MS; ms += 100) {
    const at = bootPosition(ms)
    if (at?.card === card) return ms + 300
  }
  throw new Error(`no card ${card}`)
}

test("ctrl+c, focus and mouse noise do not skip cards", () => {
  const ctx = createFakeContext()
  const { app, wait, text } = mountScreen(createBootScreen({ bell: () => undefined }), ctx)
  wait(100)
  app.press("ctrl+c")
  app.press("alt+x")
  wait(100)
  assert.doesNotMatch(text(), /MEMORY CARD|AMAGIRI/)
  assert.deepEqual(ctx.gone, [])
})

test("a stall does not restart the boot or ring again", () => {
  let bells = 0
  const ctx = createFakeContext()
  const { app, wait } = mountScreen(createBootScreen({ bell: () => bells++ }), ctx)
  wait(500)
  app.advance(2000)
  wait(BOOT_TOTAL_MS)
  assert.equal(bells, 1)
  assert.deepEqual(ctx.gone, [{ kind: "title" }])
})
