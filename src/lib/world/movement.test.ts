import assert from "node:assert/strict"
import { test } from "node:test"
import { brushFromAABB, PlayerController, RUN_SPEED, vec3, World } from "@unsurf/cs-movement"
import { GAME, INPUT } from "../../game.config.ts"
import { movementSettings } from "./movement.config.ts"

const FLOOR = 100_000

test("movement settings lock auto bhop and the speed clamp on", () => {
  const settings = movementSettings()
  assert.equal(settings.autobhop, true)
  assert.equal(settings.bhopSpeedClamp, true)
})

test("strafe-jumping in the open never takes off faster than 1.1x run speed", () => {
  const world = new World()
  world.solids.push(brushFromAABB(vec3(-FLOOR, -16, -FLOOR), vec3(FLOOR, 0, FLOOR)))
  const player = new PlayerController(world, movementSettings(), vec3(0, 1, 0))
  const dt = GAME.tickSeconds
  player.input.forward = true
  for (let i = 0; i < 64; i++) player.tick(dt)
  player.input.forward = false
  player.input.jump = true
  let wasOnGround = player.onGround
  let takeoffs = 0
  let fastest = 0
  const swing = 32
  for (let i = 0; i < 20 * 64; i++) {
    const leftward = Math.floor(i / swing) % 2 === 0
    player.input.left = leftward
    player.input.right = !leftward
    player.yaw += (leftward ? 1 : -1) * INPUT.turnDegPerSec * dt
    player.tick(dt)
    if (wasOnGround && !player.onGround) {
      takeoffs++
      fastest = Math.max(fastest, player.horizontalSpeed)
    }
    wasOnGround = player.onGround
  }
  assert.ok(takeoffs >= 20, `hopped (${takeoffs})`)
  assert.ok(fastest > RUN_SPEED, `strafing built speed (${fastest.toFixed(1)})`)
  assert.ok(fastest <= RUN_SPEED * 1.1 + 5, `takeoff clamped (${fastest.toFixed(1)})`)
})
