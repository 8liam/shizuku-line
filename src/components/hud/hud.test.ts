import assert from "node:assert/strict"
import { test } from "node:test"
import { createTestApp, paint } from "tui"
import { drawHud } from "./hud.component.ts"
import type { HudState } from "./hud.types.ts"

const BASE: HudState = {
  speed: 287.6,
  showSpeed: true,
  stamps: 2,
  holding: "watch",
  objective: "Find what Tanabe lost.",
  prompt: "Talk to Tanabe",
  levelName: "Hachiman-mae",
  levelNameJp: "八幡前",
  card: null,
}

function render(state: HudState): string {
  const app = createTestApp({
    columns: 80,
    rows: 24,
    view: (frame) => {
      paint(frame, frame.rect, { bg: "#223344" })
      drawHud(frame, frame.rect, state)
    },
  })
  return app.screen().join("\n")
}

test("hud shows stop, objective, ticket, prompt and speed", () => {
  const screen = render(BASE)
  assert.match(screen, /Hachiman-mae/)
  assert.match(screen, /八幡前/)
  assert.match(screen, /Find what Tanabe lost\./)
  assert.match(screen, /TICKET ◉ ◉ ○ ○/)
  assert.match(screen, /Holding: Pocket watch/)
  assert.match(screen, /\[F\] Talk to Tanabe/)
  assert.match(screen, /288 u\/s/)
})

test("hud hides speed and prompt when asked", () => {
  const screen = render({ ...BASE, showSpeed: false, prompt: null })
  assert.doesNotMatch(screen, /u\/s/)
  assert.doesNotMatch(screen, /\[F\]/)
})

test("hud draws the coward card", () => {
  const screen = render({ ...BASE, card: "A jumpscare happened here. Please imagine it." })
  assert.match(screen, /A jumpscare happened here\./)
})
