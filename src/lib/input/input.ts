import type { SessionInput } from "../contracts.ts"
import { INPUT_KEYS } from "./input.config.ts"
import type { HeldSource } from "./input.types.ts"

function anyHeld(frame: HeldSource, keys: readonly string[]): boolean {
  return keys.some((key) => frame.held(key))
}

function axis(positive: boolean, negative: boolean): number {
  return (positive ? 1 : 0) - (negative ? 1 : 0)
}

/** Reads held keys into a SessionInput. The app must run with `heldKeys: true`. */
export function inputFromFrame(frame: HeldSource): SessionInput {
  return {
    forward: anyHeld(frame, INPUT_KEYS.forward),
    back: anyHeld(frame, INPUT_KEYS.back),
    left: anyHeld(frame, INPUT_KEYS.left),
    right: anyHeld(frame, INPUT_KEYS.right),
    jump: anyHeld(frame, INPUT_KEYS.jump),
    duck: anyHeld(frame, INPUT_KEYS.duck),
    turn: axis(anyHeld(frame, INPUT_KEYS.turnLeft), anyHeld(frame, INPUT_KEYS.turnRight)),
    look: axis(anyHeld(frame, INPUT_KEYS.lookUp), anyHeld(frame, INPUT_KEYS.lookDown)),
  }
}
