import assert from "node:assert/strict"
import { test } from "node:test"
import { SCARE_IDS } from "../contracts.ts"
import { SCARES } from "./scares.ts"

const STEP = 0.02

function samples(seconds: number): number[] {
  const out: number[] = []
  for (let t = 0; t < seconds; t += STEP) out.push(t)
  return out
}

test("every scare has a definition", () => {
  for (const id of SCARE_IDS) {
    const def = SCARES[id]
    assert.equal(def.id, id)
    assert.ok(def.seconds > 0)
    for (const bell of def.bellAt) assert.ok(bell >= 0 && bell < def.seconds, `${id} bell at ${bell}`)
    assert.equal(def.overlayAt(def.seconds + 1, false), null)
    assert.equal(def.lightsAt(-1), null)
  }
})

test("coward mode never shows a face, and shows a card where one would be", () => {
  for (const id of SCARE_IDS) {
    let carded = false
    for (const t of samples(SCARES[id].seconds)) {
      const brave = SCARES[id].overlayAt(t, false)
      const coward = SCARES[id].overlayAt(t, true)
      assert.equal(coward?.face ?? null, null, `${id} face at ${t}`)
      assert.equal(coward?.shake ?? 0, 0)
      assert.equal(brave?.card ?? null, null, `${id} card without coward mode`)
      if (brave?.face != null) assert.ok(coward?.card, `${id} face at ${t} has no card`)
      if (coward?.card) carded = true
    }
    assert.ok(carded, `${id} never shows a card`)
  }
})

test("the blackout scare is dark, then the face fills the screen", () => {
  const def = SCARES["blackout-woman"]
  assert.equal(def.lightsAt(0.5), 0)
  assert.equal(def.overlayAt(0.5, false), null)
  const hit = def.overlayAt(1.3, false)
  assert.equal(hit?.face, "face-woman")
  assert.ok((hit?.faceScale ?? 0) > 0.9)
  assert.ok((hit?.shake ?? 0) > 0)
  assert.deepEqual(def.bellAt, [1.2])
})

test("the conductor stares: his face grows slowly, with no flash", () => {
  const def = SCARES["conductor-face"]
  const early = def.overlayAt(0.5, false)
  const late = def.overlayAt(3.6, false)
  assert.ok((early?.faceScale ?? 1) < (late?.faceScale ?? 0))
  assert.equal(late?.flash, null)
})
