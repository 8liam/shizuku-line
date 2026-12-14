import assert from "node:assert/strict"
import { test } from "node:test"
import { createTestApp, split } from "tui"
import type { DialogueLine } from "../../lib/contracts.ts"
import { createDialogueController, drawDialogueBox } from "./dialogue-box.component.ts"

const BOX_ROWS = 7
const TEXT_SPEED = 45

const LINES: readonly DialogueLine[] = [
  {
    speaker: "tanabe",
    text: "My wife is keeping dinner warm. Saba miso.",
    jp: "家内が夕飯を温めて待っとる。",
  },
  {
    speaker: "conductor",
    style: "announcement",
    text: "Please do not bunny-hop in the aisle.",
    jp: "車内でのバニーホップはご遠慮ください。",
  },
]

/** Draws the box after `seconds` of typing at the default text speed. */
function render(seconds = 0) {
  const dialogue = createDialogueController()
  dialogue.open(LINES)
  dialogue.update(seconds, TEXT_SPEED)
  const app = createTestApp({
    columns: 80,
    rows: 24,
    view: (frame) => {
      const [, box] = split(frame.rect, "rows", [-1, BOX_ROWS])
      const state = dialogue.state()
      if (state !== null && box !== undefined) drawDialogueBox(frame, box, state)
    },
    keys: (key) => dialogue.keys(key),
  })
  return { app, dialogue, screen: () => app.screen().join("\n") }
}

test("the box shows the speaker, the Japanese line and the text at 80x24", () => {
  const { screen } = render(10)
  const out = screen()
  assert.ok(out.includes("Tanabe Genzō"), out)
  assert.ok(out.includes("田辺 源三"), out)
  assert.ok(out.includes("家内が夕飯を温めて待っとる。"), out)
  assert.ok(out.includes("My wife is keeping dinner warm. Saba miso."), out)
  assert.ok(out.includes("▼"), out)
})

test("text types out over time", () => {
  const { screen } = render(0.2)
  assert.ok(screen().includes("My wife"))
  assert.ok(!screen().includes("Saba miso"))
  assert.ok(!screen().includes("▼"))
})

test("first press completes the line, the next moves on, then it is done", () => {
  const { app, dialogue, screen } = render()
  app.press("f")
  assert.equal(dialogue.state()?.complete, true)
  app.press("enter")
  app.settle()
  assert.equal(dialogue.state()?.line.speaker, "conductor")
  assert.ok(screen().includes("ANNOUNCEMENT"))
  app.press("enter")
  app.press("enter")
  assert.equal(dialogue.done(), true)
  assert.equal(dialogue.state(), null)
})

test("text speed 0 shows the whole line at once", () => {
  const dialogue = createDialogueController()
  dialogue.open(LINES)
  dialogue.update(0, 0)
  assert.equal(dialogue.state()?.complete, true)
})

test("long Japanese lines wrap instead of being cut", () => {
  const dialogue = createDialogueController()
  dialogue.open([
    {
      speaker: "conductor",
      text: "I was the conductor of No. 7.",
      jp: "私は七号車の車掌だった。あの夜、君の切符を切った。子供一枚と、もっと小さいのを一枚。",
    },
  ])
  dialogue.update(10, TEXT_SPEED)
  const app = createTestApp({
    columns: 80,
    rows: 24,
    view: (frame) => {
      const [, box] = split(frame.rect, "rows", [-1, BOX_ROWS])
      const state = dialogue.state()
      if (state !== null && box !== undefined) drawDialogueBox(frame, box, state)
    },
  })
  assert.ok(app.screen().join("\n").includes("一枚。"))
})
