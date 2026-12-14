import type { GameEvent, ScareOverlay, SessionInput, StoryCommand } from "../contracts.ts"
import { createSession } from "../world/session.ts"
import { createStory } from "../story/story.ts"
import { SCARES } from "../story/scares.ts"
import { createDialogueController } from "../../components/dialogue-box/dialogue-box.component.ts"
import { RUNNER } from "./game-runner.config.ts"
import type { Blocking, GameRunner, RunnerOptions } from "./game-runner.types.ts"

const NEUTRAL: SessionInput = {
  forward: false,
  back: false,
  left: false,
  right: false,
  jump: false,
  duck: false,
  turn: 0,
  look: 0,
}

/**
 * Glues a world session to the story: steps the session, feeds its events to the story, and runs
 * the story's commands strictly in order. Dialogue, wait and scare block the queue until done.
 */
export function createGameRunner(options: RunnerOptions): GameRunner {
  const story = createStory(options.save ?? undefined)
  const session = createSession(story.snapshot().level)
  const dialogue = createDialogueController()
  const queue: StoryCommand[] = []
  let blocking: Blocking = { kind: "none" }
  let finished = false
  /** The story's own freeze. The runner also freezes the world while dialogue or a scare plays. */
  let storyFrozen = false
  let worldFrozen = false

  const syncFreeze = (): void => {
    const want = storyFrozen || blocking.kind === "dialogue" || blocking.kind === "scare"
    if (want === worldFrozen) return
    worldFrozen = want
    session.apply({ type: "freeze", frozen: want })
  }

  const push = (commands: readonly StoryCommand[]): void => {
    queue.push(...commands)
  }

  const handle = (event: GameEvent): void => {
    if (finished) return
    push(story.handle(event))
  }

  /** Runs one command. Returns true when it blocks the queue. */
  const run = (command: StoryCommand): boolean => {
    switch (command.type) {
      case "load-level":
      case "doors":
      case "entity":
      case "stalker":
      case "lights":
      case "tram":
      case "rain":
        session.apply(command)
        return false
      case "freeze":
        storyFrozen = command.frozen
        syncFreeze()
        return false
      case "dialogue":
        dialogue.open(command.lines)
        blocking = { kind: "dialogue" }
        return true
      case "wait":
        blocking = { kind: "wait", left: command.seconds }
        return true
      case "scare":
        blocking = { kind: "scare", def: SCARES[command.id], t: 0, bells: 0 }
        return true
      case "objective":
      case "stamp":
      case "hold":
        // The story's snapshot already holds these; the HUD reads it every frame.
        return false
      case "save":
        options.hooks.save(story.serialize())
        return false
      case "game-over":
        options.hooks.gameOver()
        return false
      case "ending":
        finished = true
        options.hooks.clearSave()
        options.hooks.ending(command.id)
        return false
    }
  }

  const drain = (): void => {
    while (blocking.kind === "none" && queue.length > 0 && !finished) {
      const next = queue.shift()
      if (next !== undefined) run(next)
    }
  }

  const advanceBlocking = (dt: number): void => {
    switch (blocking.kind) {
      case "none":
        return
      case "dialogue":
        dialogue.update(dt, options.settings().textSpeed)
        if (dialogue.done()) blocking = { kind: "none" }
        return
      case "wait":
        blocking.left -= dt
        if (blocking.left <= 0) blocking = { kind: "none" }
        return
      case "scare": {
        const scare = blocking
        scare.t += dt
        while (scare.bells < scare.def.bellAt.length && (scare.def.bellAt[scare.bells] ?? Infinity) <= scare.t) {
          scare.bells += 1
          if (options.settings().bell) options.hooks.bell()
        }
        if (scare.t >= scare.def.seconds) blocking = { kind: "none" }
        return
      }
    }
  }

  push(story.start())
  drain()

  return {
    session,
    story,
    dialogue,
    get level() {
      return session.level
    },
    get blocking() {
      return blocking
    },
    update: (rawDt, input) => {
      const dt = Math.min(Math.max(rawDt, 0), RUNNER.maxDt)
      advanceBlocking(dt)
      drain()
      syncFreeze()
      const busy = blocking.kind !== "none" || queue.length > 0
      const events = session.step(dt, worldFrozen ? NEUTRAL : input, options.settings())
      for (const event of events) {
        // Ticks during a cutscene would count toward story timers for a level not yet on screen.
        if (event.type === "tick" && busy) continue
        handle(event)
      }
      drain()
      syncFreeze()
    },
    interact: () => {
      if (blocking.kind === "dialogue") {
        dialogue.advance()
        if (dialogue.done()) {
          blocking = { kind: "none" }
          drain()
          syncFreeze()
        }
        return
      }
      if (blocking.kind !== "none") return
      const entity = session.focus()
      if (entity === null || story.promptFor(entity) === null) return
      handle({ type: "interact", entity })
      drain()
      syncFreeze()
    },
    retry: () => {
      queue.length = 0
      blocking = { kind: "none" }
      finished = false
      storyFrozen = false
      syncFreeze()
      handle({ type: "retry" })
      drain()
    },
    focus: () => {
      if (blocking.kind !== "none") return null
      const entity = session.focus()
      if (entity === null) return null
      const prompt = story.promptFor(entity)
      return prompt === null ? null : { entity, prompt }
    },
    overlay: (): ScareOverlay | null =>
      blocking.kind === "scare" ? blocking.def.overlayAt(blocking.t, options.settings().cowardMode) : null,
    view: () => {
      const overlay = blocking.kind === "scare" ? blocking.def.overlayAt(blocking.t, options.settings().cowardMode) : null
      const view = session.view(options.settings().rainDensity, overlay)
      if (blocking.kind !== "scare") return view
      const lights = blocking.def.lightsAt(blocking.t)
      return lights === null ? view : { ...view, lights }
    },
    snapshot: () => story.snapshot(),
  }
}
