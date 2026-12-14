import assert from "node:assert/strict"
import { test } from "node:test"
import { RUN_SPEED } from "@unsurf/cs-movement"
import type { GameEvent, Session, SessionInput } from "../contracts.ts"
import { DEFAULT_GAME_SETTINGS } from "../settings/settings.schema.ts"
import { GAME, INPUT, WORLD } from "../../game.config.ts"
import { cellCentre, cellOf } from "./grid.ts"
import { LEVELS } from "./levels/levels.ts"
import { createSession } from "./session.ts"

const IDLE: SessionInput = {
  forward: false,
  back: false,
  left: false,
  right: false,
  jump: false,
  duck: false,
  turn: 0,
  look: 0,
}
const FRAME = 1 / 30

function hold(partial: Partial<SessionInput>): SessionInput {
  return { ...IDLE, ...partial }
}

function position(session: Session): { x: number; z: number; cell: readonly [number, number] } {
  const { eye } = session.view(1, null)
  return { x: eye.x, z: eye.z, cell: cellOf(eye.x, eye.z) }
}

/** Steps frames until `done` holds or `seconds` pass. Returns every event. */
function runUntil(session: Session, input: SessionInput, seconds: number, done: () => boolean = () => false): GameEvent[] {
  const events: GameEvent[] = []
  for (let t = 0; t < seconds && !done(); t += FRAME) {
    events.push(...session.step(FRAME, input, DEFAULT_GAME_SETTINGS))
  }
  return events
}

function triggers(events: readonly GameEvent[]): string[] {
  return events.flatMap((e) => (e.type === "trigger" ? [e.id] : []))
}

test("every level loads with the player standing at spawn", () => {
  for (const id of Object.keys(LEVELS) as (keyof typeof LEVELS)[]) {
    const session = createSession(id)
    runUntil(session, IDLE, 0.5)
    assert.equal(session.level, id)
    assert.ok(session.player.onGround, `${id} grounded`)
    assert.deepEqual(position(session).cell, LEVELS[id].spawn.cell)
  }
})

test("step runs fixed ticks and emits one tick event per call", () => {
  const session = createSession("hachiman")
  const events = session.step(GAME.tickSeconds * 100, IDLE, DEFAULT_GAME_SETTINGS)
  assert.equal(events.filter((e) => e.type === "tick").length, 1)
  const none = session.step(0, IDLE, DEFAULT_GAME_SETTINGS)
  assert.deepEqual(none.map((e) => e.type), ["tick"])
})

test("holding forward and jump down the kurokawa aisle never beats the bhop clamp", () => {
  const session = createSession("kurokawa")
  const start = position(session).z
  runUntil(session, hold({ forward: true }), 1)
  let top = 0
  for (let i = 0; i < 2 * 64; i++) {
    const events = session.step(GAME.tickSeconds, hold({ forward: true, jump: true }), DEFAULT_GAME_SETTINGS)
    for (const event of events) if (event.type === "tick") top = Math.max(top, event.speed)
  }
  assert.ok(top > RUN_SPEED * 0.9, `got up to speed (${top.toFixed(1)})`)
  assert.ok(top <= RUN_SPEED * 1.1 + 1, `clamped (${top.toFixed(1)})`)
  assert.ok(start - position(session).z > 8 * WORLD.cellSize, "travelled through a gangway door")
})

test("kurokawa ignores door commands: gangways stay automatic", () => {
  const session = createSession("kurokawa")
  session.apply({ type: "doors", open: false })
  const stopAt = cellCentre([2, 3]).z
  runUntil(session, hold({ forward: true }), 30, () => position(session).z < stopAt)
  runUntil(session, IDLE, 1)
  assert.equal(session.focus(), "brake")
})

test("hachiman: through the open door fires platform, back fires aboard", () => {
  const session = createSession("hachiman")
  runUntil(session, IDLE, 0.3)
  const shut = runUntil(session, hold({ right: true }), 1.5)
  assert.ok(position(session).cell[0] <= 3, "closed door blocks")
  assert.deepEqual(triggers(shut), [])
  session.apply({ type: "doors", open: true })
  const out = runUntil(session, hold({ right: true }), 3, () => position(session).cell[0] >= 6)
  assert.deepEqual(triggers(out), ["platform"])
  const back = runUntil(session, hold({ left: true }), 3, () => position(session).cell[0] <= 2)
  assert.deepEqual(triggers(back), ["aboard"])
})

test("closing doors never shuts one on the player", () => {
  const session = createSession("hachiman")
  session.apply({ type: "doors", open: true })
  runUntil(session, hold({ right: true }), 3, () => position(session).cell[0] === 4)
  session.apply({ type: "doors", open: false })
  const index = 12 * session.grid.columns + 4
  assert.equal(session.grid.solid[index], 0)
  runUntil(session, hold({ right: true }), 2, () => position(session).cell[0] >= 6)
  runUntil(session, IDLE, 0.2)
  assert.equal(session.grid.solid[index], 1)
})

test("a chasing stalker catches a player who stands still, once", () => {
  const session = createSession("hachiman")
  session.apply({ type: "entity", id: "woman", at: "aisle-far" })
  session.apply({ type: "stalker", stalker: { mode: "chase", speed: 200 } })
  const events = runUntil(session, IDLE, 10)
  assert.equal(events.filter((e) => e.type === "caught").length, 1)
})

test("a lurking stalker holds still in full light and moves in the dark", () => {
  const session = createSession("hachiman")
  session.apply({ type: "entity", id: "woman", at: "aisle-far" })
  session.apply({ type: "stalker", stalker: { mode: "lurk", speed: 200 } })
  const lit = runUntil(session, IDLE, 3)
  assert.equal(lit.filter((e) => e.type === "caught").length, 0)
  session.apply({ type: "lights", level: 0.1, flicker: false })
  const dark = runUntil(session, IDLE, 6)
  assert.equal(dark.filter((e) => e.type === "caught").length, 1)
})

test("entities move to markers, swap sprites and fade out", () => {
  const session = createSession("hachiman")
  session.apply({ type: "entity", id: "tanabe", at: "owner-exit", sprite: "tanabe-awake" })
  const exit = cellCentre(LEVELS.hachiman.markers["owner-exit"] ?? [0, 0])
  const tanabe = () => session.view(1, null).sprites.find((s) => s.sprite === "tanabe-awake")
  assert.equal(tanabe()?.x, exit.x)
  session.apply({ type: "entity", id: "tanabe", fadeOut: 1 })
  runUntil(session, IDLE, 0.5)
  const alpha = tanabe()?.alpha ?? 0
  assert.ok(alpha > 0 && alpha < 1, `half faded (${alpha})`)
  runUntil(session, IDLE, 0.7)
  assert.equal(tanabe(), undefined)
})

test("behind-player lands on a walkable cell behind the view", () => {
  const session = createSession("hachiman")
  session.apply({ type: "entity", id: "woman", at: "behind-player", visible: true })
  const woman = session.view(1, null).sprites.find((s) => s.sprite === "woman")
  assert.ok(woman !== undefined)
  const here = position(session)
  assert.ok(woman.z > here.z, "behind is +Z when looking down -Z")
  const [c, r] = cellOf(woman.x, woman.z)
  assert.equal(session.grid.solid[r * session.grid.columns + c], 0)
})

test("freeze ignores input", () => {
  const session = createSession("kurokawa")
  session.apply({ type: "freeze", frozen: true })
  const before = position(session)
  runUntil(session, hold({ forward: true, turn: 1 }), 1)
  assert.ok(Math.abs(position(session).z - before.z) < 1)
  assert.equal(session.view(1, null).yaw, LEVELS.kurokawa.spawn.yaw)
})

test("lights, rain and tram state reach the view", () => {
  const session = createSession("hachiman")
  session.apply({ type: "lights", level: 0.5, flicker: false })
  session.apply({ type: "rain", intensity: 0.5 })
  session.apply({ type: "tram", moving: true })
  runUntil(session, IDLE, 0.4)
  const view = session.view(0.8, null)
  assert.equal(view.lights, 0.5)
  assert.ok(Math.abs(view.rain - 0.4) < 1e-9)
  assert.equal(view.tramMoving, true)
  session.apply({ type: "lights", level: 1, flicker: true })
  const samples = Array.from({ length: 40 }, () => {
    runUntil(session, IDLE, 0.05)
    return session.view(1, null).lights
  })
  assert.ok(samples.every((l) => l >= 0 && l <= 1))
  assert.ok(new Set(samples).size > 1, "flicker varies")
})

test("koen: staring at a tram window for 3 seconds fires window-gaze", () => {
  const session = createSession("koen")
  runUntil(session, hold({ forward: true }), 3, () => position(session).cell[1] <= 8)
  runUntil(session, hold({ left: true }), 2, () => position(session).cell[0] === 1)
  runUntil(session, IDLE, 0.5)
  const lookingAhead = runUntil(session, IDLE, 4)
  assert.deepEqual(triggers(lookingAhead), [], "looking down the aisle does not count")
  const quarterTurn = Math.round(90 / (INPUT.turnDegPerSec * GAME.tickSeconds))
  for (let i = 0; i < quarterTurn; i++) session.step(GAME.tickSeconds, hold({ turn: 1 }), DEFAULT_GAME_SETTINGS)
  const short = runUntil(session, IDLE, 2.5)
  assert.deepEqual(triggers(short), [])
  const long = runUntil(session, IDLE, 1)
  assert.deepEqual(triggers(long), ["window-gaze"])
})

test("kurokawa: a scripted walk reaches the cab and the brake is in focus", () => {
  const session = createSession("kurokawa")
  const stopAt = cellCentre([2, 3]).z
  const walk = runUntil(session, hold({ forward: true }), 30, () => position(session).z < stopAt)
  assert.ok(position(session).z < stopAt, "reached the cab")
  const settle = runUntil(session, IDLE, 1)
  const fired = triggers([...walk, ...settle])
  assert.ok(fired.includes("chase-start"))
  assert.ok(fired.includes("cab"))
  assert.equal(session.focus(), "brake")
})

test("load-level resets the player to the new spawn", () => {
  const session = createSession("hachiman")
  runUntil(session, hold({ forward: true }), 1)
  session.apply({ type: "load-level", level: "koen" })
  assert.equal(session.level, "koen")
  assert.deepEqual(position(session).cell, LEVELS.koen.spawn.cell)
})
