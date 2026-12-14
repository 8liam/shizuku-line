import assert from "node:assert/strict"
import { test } from "node:test"
import { inputFromFrame } from "./input.ts"

function frameHolding(...keys: string[]) {
  const held = new Set(keys)
  return { held: (key: string) => held.has(key) }
}

test("nothing held is a neutral input", () => {
  assert.deepEqual(inputFromFrame(frameHolding()), {
    forward: false,
    back: false,
    left: false,
    right: false,
    jump: false,
    duck: false,
    turn: 0,
    look: 0,
  })
})

test("wasd, jump and duck map to movement", () => {
  const input = inputFromFrame(frameHolding("w", "a", "space", "c"))
  assert.equal(input.forward, true)
  assert.equal(input.left, true)
  assert.equal(input.jump, true)
  assert.equal(input.duck, true)
  assert.equal(input.back, false)
  assert.equal(input.right, false)
})

test("arrows and q/e turn, up/down look", () => {
  assert.equal(inputFromFrame(frameHolding("left")).turn, 1)
  assert.equal(inputFromFrame(frameHolding("q")).turn, 1)
  assert.equal(inputFromFrame(frameHolding("right")).turn, -1)
  assert.equal(inputFromFrame(frameHolding("e")).turn, -1)
  assert.equal(inputFromFrame(frameHolding("left", "right")).turn, 0)
  assert.equal(inputFromFrame(frameHolding("up")).look, 1)
  assert.equal(inputFromFrame(frameHolding("down")).look, -1)
})
