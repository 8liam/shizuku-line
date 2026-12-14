import assert from "node:assert/strict"
import { test } from "node:test"
import type { EndingId, LevelId } from "../contracts.ts"
import { DEFAULT_GAME_SETTINGS } from "../settings/settings.schema.ts"
import { drive, reached, type Goal } from "./autopilot.testing.ts"
import { createGameRunner } from "./game-runner.ts"

const ROUTE: Record<LevelId, readonly Goal[]> = {
  prologue: [{ reach: "board" }],
  hachiman: [{ interact: "tanabe" }, { reach: "platform" }, { interact: "watch" }, { interact: "tanabe" }],
  koen: [{ interact: "mio" }, { reach: "platform" }, { interact: "phone" }, { interact: "mio" }],
  minato: [{ interact: "sora" }, { reach: "platform" }, { interact: "boot" }, { interact: "sora" }],
  kurokawa: [{ interact: "conductor" }, { reach: "chase-start" }, { reach: "cab" }, { interact: "brake" }],
}

const FRAME = 1 / 30
const IDLE = { forward: false, back: false, left: false, right: false, jump: false, duck: false, turn: 0, look: 0 }
const MAX_FRAMES = 30 * 60 * 15

test("an autopilot drives the real session and story to the true ending", () => {
  const settings = { ...DEFAULT_GAME_SETTINGS, textSpeed: 0, bell: false }
  let ending: EndingId | null = null
  let gameOvers = 0
  const runner = createGameRunner({
    settings: () => settings,
    hooks: {
      bell: () => undefined,
      save: () => undefined,
      clearSave: () => undefined,
      gameOver: () => {
        gameOvers += 1
      },
      ending: (id) => {
        ending = id
      },
    },
  })
  const progress: Record<LevelId, number> = { prologue: 0, hachiman: 0, koen: 0, minato: 0, kurokawa: 0 }
  const visited: LevelId[] = []
  let frames = 0
  let lastGameOvers = 0
  for (; frames < MAX_FRAMES && ending === null; frames++) {
    const level = runner.level
    if (visited.at(-1) !== level) {
      visited.push(level)
      if (process.env.AUTOPILOT_DEBUG) console.log(frames, level)
    }
    if (gameOvers !== lastGameOvers) {
      lastGameOvers = gameOvers
      progress[level] = 0
      runner.retry()
      continue
    }
    if (runner.blocking.kind === "dialogue") {
      runner.interact()
      runner.update(FRAME, IDLE)
      continue
    }
    const goal = ROUTE[level][progress[level]]
    if (goal === undefined) {
      runner.update(FRAME, IDLE)
      continue
    }
    const { input, interact } = drive(runner, goal)
    if (interact) {
      runner.interact()
      progress[level] += 1
    }
    runner.update(FRAME, input)
    if (reached(runner, goal)) progress[level] += 1
  }
  assert.deepEqual(visited.filter((l, i) => visited.indexOf(l) === i), ["prologue", "hachiman", "koen", "minato", "kurokawa"])
  assert.equal(ending, "true", `no ending after ${frames} frames; level ${runner.level}, step ${progress[runner.level]}, game overs ${gameOvers}`)
})

test("standing still through the Minato hand-off and into Kurokawa does not trigger the stay ending", () => {
  const settings = { ...DEFAULT_GAME_SETTINGS, textSpeed: 45, bell: false }
  let ending: EndingId | null = null
  const runner = createGameRunner({
    settings: () => settings,
    hooks: { bell: () => undefined, save: () => undefined, clearSave: () => undefined, gameOver: () => undefined, ending: (id) => (ending = id) },
  })
  const progress: Record<LevelId, number> = { prologue: 0, hachiman: 0, koen: 0, minato: 0, kurokawa: 0 }
  let frames = 0
  // Autopilot up to the moment the boot is handed back to Sora.
  for (; frames < MAX_FRAMES && !(runner.level === "minato" && progress.minato >= ROUTE.minato.length); frames++) {
    if (runner.blocking.kind === "dialogue") {
      runner.interact()
      runner.update(FRAME, IDLE)
      continue
    }
    const goal = ROUTE[runner.level][progress[runner.level]]
    if (goal === undefined) {
      runner.update(FRAME, IDLE)
      continue
    }
    const { input, interact } = drive(runner, goal)
    if (interact) {
      runner.interact()
      progress[runner.level] += 1
    }
    runner.update(FRAME, input)
    if (reached(runner, goal)) progress[runner.level] += 1
  }
  // Read slowly, never move, for 90 seconds.
  for (let i = 0; i < 30 * 90; i++) {
    if (i % 60 === 0) runner.interact()
    runner.update(FRAME, IDLE)
  }
  assert.equal(runner.level, "kurokawa")
  assert.equal(ending, null)
})

test("the secret stay ending is reachable: talk to the conductor, take a step, then wait", () => {
  const settings = { ...DEFAULT_GAME_SETTINGS, textSpeed: 0, bell: false }
  let ending: EndingId | null = null
  let gameOvers = 0
  const runner = createGameRunner({
    settings: () => settings,
    hooks: {
      bell: () => undefined,
      save: () => undefined,
      clearSave: () => undefined,
      gameOver: () => (gameOvers += 1),
      ending: (id) => (ending = id),
    },
  })
  const progress: Record<LevelId, number> = { prologue: 0, hachiman: 0, koen: 0, minato: 0, kurokawa: 0 }
  for (let f = 0; f < MAX_FRAMES && !(runner.level === "kurokawa" && progress.kurokawa >= 1); f++) {
    if (runner.blocking.kind === "dialogue") {
      runner.interact()
      runner.update(FRAME, IDLE)
      continue
    }
    const goal = ROUTE[runner.level][progress[runner.level]]
    if (goal === undefined) {
      runner.update(FRAME, IDLE)
      continue
    }
    const { input, interact } = drive(runner, goal)
    if (interact) {
      runner.interact()
      progress[runner.level] += 1
    }
    runner.update(FRAME, input)
    if (reached(runner, goal)) progress[runner.level] += 1
  }
  for (let i = 0; i < 30 * 60 && runner.blocking.kind !== "none"; i++) {
    runner.interact()
    runner.update(FRAME, IDLE)
  }
  for (let i = 0; i < 15; i++) runner.update(FRAME, { ...IDLE, back: true })
  for (let i = 0; i < 30 * 25 && ending === null; i++) {
    if (runner.blocking.kind === "dialogue") runner.interact()
    runner.update(FRAME, IDLE)
  }
  assert.equal(gameOvers, 0)
  assert.equal(ending, "stay")
})
