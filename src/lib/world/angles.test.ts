import assert from "node:assert/strict"
import { test } from "node:test"
import { angleOff, forwardOf, yawToward } from "./angles.ts"

test("yaw matches cs-movement's forward vector", () => {
  assert.ok(Math.abs(yawToward(0, -1)) < 1e-9)
  assert.ok(Math.abs(yawToward(1, 0) + 90) < 1e-9)
  assert.ok(Math.abs(yawToward(-1, 0) - 90) < 1e-9)
  assert.ok(Math.abs(Math.abs(yawToward(0, 1)) - 180) < 1e-9)
  for (const yaw of [0, 45, -90, 170]) {
    const f = forwardOf(yaw)
    assert.ok(angleOff(yaw, f.x, f.z) < 1e-6)
  }
})
