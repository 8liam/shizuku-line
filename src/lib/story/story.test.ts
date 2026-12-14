import assert from "node:assert/strict"
import { test } from "node:test"
import type { EntityId, GameEvent, LevelId, Story, StoryCommand, TriggerId } from "../contracts.ts"
import { MARKERS, STAY } from "./story.config.ts"
import { createStory } from "./story.ts"

const TICK = 1 / 64

/** Plays events the way the game screen would, checking invariants on every batch. */
function driver(story: Story) {
  const log: StoryCommand[] = []
  const check = (batch: readonly StoryCommand[]): readonly StoryCommand[] => {
    let frozen = false
    for (const cmd of batch) {
      if (cmd.type === "freeze") frozen = cmd.frozen
      if (cmd.type === "entity" && cmd.at !== undefined) {
        assert.ok((MARKERS as readonly string[]).includes(cmd.at), `unknown marker ${cmd.at}`)
      }
      if (cmd.type === "stalker" && cmd.stalker.mode === "stand") {
        assert.ok((MARKERS as readonly string[]).includes(cmd.stalker.at), `unknown marker ${cmd.stalker.at}`)
      }
    }
    const last = batch.at(-1)
    const terminal = last?.type === "game-over" || last?.type === "ending"
    assert.ok(!frozen || terminal, "batch left the player frozen")
    log.push(...batch)
    return batch
  }
  const send = (event: GameEvent): readonly StoryCommand[] => check(story.handle(event))
  return {
    log,
    start: () => check(story.start()),
    send,
    trigger: (id: TriggerId, level: LevelId) => send({ type: "trigger", id, level }),
    interact: (entity: EntityId) => {
      assert.notEqual(story.promptFor(entity), null, `no prompt for ${entity} at ${story.snapshot().level}`)
      const batch = send({ type: "interact", entity })
      assert.ok(batch.length > 0, `prompt for ${entity} did nothing`)
      return batch
    },
    /** A second of the player walking around: nothing should happen. */
    walk: () => {
      for (let t = 0; t < 1; t += TICK) assert.deepEqual(send({ type: "tick", dt: TICK, speed: 200 }), [])
    },
    still: (seconds: number) => {
      const out: StoryCommand[] = []
      for (let t = 0; t < seconds; t += TICK) out.push(...send({ type: "tick", dt: TICK, speed: 0 }))
      return out
    },
  }
}

const has = (batch: readonly StoryCommand[], pred: (c: StoryCommand) => boolean): boolean => batch.some(pred)
const loads = (batch: readonly StoryCommand[], level: LevelId): boolean =>
  has(batch, (c) => c.type === "load-level" && c.level === level)

test("the scripted playthrough reaches the true ending", () => {
  const story = createStory()
  const d = driver(story)

  const opening = d.start()
  assert.deepEqual(opening[0], { type: "load-level", level: "prologue" })
  assert.ok(has(opening, (c) => c.type === "save"))
  assert.ok(story.snapshot().objective.length > 0)

  // Prologue
  assert.ok(loads(d.trigger("board", "prologue"), "hachiman"))
  assert.equal(story.serialize().level, "hachiman")

  // Hachiman-mae
  assert.equal(story.promptFor("watch"), null, "item hidden before talking")
  assert.equal(story.promptFor("tanabe"), "[F] Talk to Tanabe")
  d.walk()
  d.interact("tanabe")
  assert.ok(d.trigger("platform", "hachiman").length > 0)
  d.interact("watch")
  assert.deepEqual(d.trigger("aboard", "hachiman"), [])
  d.walk()
  assert.equal(story.snapshot().holding, "watch")
  assert.equal(story.promptFor("tanabe"), "[F] Give the pocket watch to Tanabe")
  const leaveHachiman = d.interact("tanabe")
  assert.ok(has(leaveHachiman, (c) => c.type === "stamp"))
  assert.ok(has(leaveHachiman, (c) => c.type === "scare" && c.id === "blackout-woman"))
  assert.ok(has(leaveHachiman, (c) => c.type === "entity" && c.id === "tanabe" && c.at === "owner-exit"))
  assert.ok(loads(leaveHachiman, "koen"))
  assert.deepEqual(story.serialize(), { version: 1, level: "koen", stamps: ["watch"] })

  // Koen-dori
  d.walk()
  d.interact("mio")
  assert.ok(has(d.trigger("window-gaze", "koen"), (c) => c.type === "scare" && c.id === "window-face"))
  assert.deepEqual(d.trigger("window-gaze", "koen"), [], "window scare fires once")
  d.trigger("platform", "koen")
  assert.ok(has(d.interact("phone"), (c) => c.type === "scare" && c.id === "phone-call"))
  assert.deepEqual(d.trigger("aboard", "koen"), [])
  d.walk()
  assert.ok(loads(d.interact("mio"), "minato"))

  // Minato
  d.walk()
  d.interact("sora")
  d.trigger("platform", "minato")
  d.interact("boot")
  assert.deepEqual(d.trigger("aboard", "minato"), [])
  d.walk()
  const leaveMinato = d.interact("sora")
  assert.ok(has(leaveMinato, (c) => c.type === "scare" && c.id === "conductor-face"))
  assert.ok(loads(leaveMinato, "kurokawa"))
  assert.deepEqual(story.serialize().stamps, ["watch", "phone", "boot"])

  // Kurokawa
  assert.equal(story.promptFor("brake"), null, "brake waits for the conductor")
  d.walk()
  d.interact("conductor")
  d.walk()
  const chase = d.trigger("chase-start", "kurokawa")
  assert.ok(has(chase, (c) => c.type === "scare" && c.id === "final-chase"))
  assert.ok(has(chase, (c) => c.type === "stalker" && c.stalker.mode === "chase"))
  d.walk()
  d.trigger("cab", "kurokawa")
  assert.equal(story.promptFor("brake"), "[F] Pull the brake")
  const end = d.interact("brake")
  assert.deepEqual(end.at(-1), { type: "ending", id: "true" })
  assert.equal(story.snapshot().stamps, 4)
  assert.deepEqual(d.send({ type: "caught" }), [], "nothing after the ending")
})

test("caught leads to game over, and retry reloads the same stop from its start", () => {
  const story = createStory({ version: 1, level: "minato", stamps: [] })
  const d = driver(story)
  d.start()
  assert.deepEqual(story.serialize().stamps, ["watch", "phone"], "stamps derive from the level")
  d.interact("sora")
  d.interact("boot")
  const caught = d.send({ type: "caught" })
  assert.ok(has(caught, (c) => c.type === "scare" && c.id === "caught"))
  assert.equal(caught.at(-1)?.type, "game-over")
  assert.equal(story.promptFor("sora"), null)
  assert.deepEqual(d.send({ type: "interact", entity: "sora" }), [])

  const retry = d.send({ type: "retry" })
  assert.deepEqual(retry[0], { type: "load-level", level: "minato" })
  assert.ok(has(retry, (c) => c.type === "hold" && c.item === null))
  assert.equal(story.snapshot().holding, null)
  assert.equal(story.snapshot().stamps, 2)
  assert.equal(story.promptFor("sora"), "[F] Talk to Sora")
})

test("she cannot catch you while she only stands and watches", () => {
  const story = createStory({ version: 1, level: "hachiman", stamps: [] })
  driver(story).start()
  assert.deepEqual(story.handle({ type: "caught" }), [])
})

test("standing still for 20 s before the chase gives the stay ending", () => {
  const story = createStory({ version: 1, level: "kurokawa", stamps: [] })
  const d = driver(story)
  d.start()
  d.interact("conductor")
  assert.deepEqual(d.still(STAY.seconds + 5), [], "stillness during the cutscene does not count")
  d.send({ type: "tick", dt: TICK, speed: 200 })
  const out = d.still(STAY.seconds + 1)
  assert.deepEqual(out.at(-1), { type: "ending", id: "stay" })
})

test("the chase cancels the stay ending", () => {
  const story = createStory({ version: 1, level: "kurokawa", stamps: [] })
  const d = driver(story)
  d.start()
  d.send({ type: "tick", dt: TICK, speed: 200 })
  d.trigger("chase-start", "kurokawa")
  assert.ok(!has(d.still(STAY.seconds + 1), (c) => c.type === "ending"))
})

test("triggers from another level are ignored", () => {
  const story = createStory()
  driver(story).start()
  assert.deepEqual(story.handle({ type: "trigger", id: "board", level: "hachiman" }), [])
})

test("entities that do nothing have no prompt", () => {
  const story = createStory({ version: 1, level: "hachiman", stamps: [] })
  driver(story).start()
  for (const id of ["woman", "mio", "sora", "phone", "boot", "brake", "watch"] as const) {
    assert.equal(story.promptFor(id), null, id)
    assert.deepEqual(story.handle({ type: "interact", entity: id }), [], id)
  }
})
