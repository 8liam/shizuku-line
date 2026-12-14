import {
  ITEM_IDS,
  type EntityId,
  type GameEvent,
  type LevelId,
  type SaveData,
  type StalkerMode,
  type Story,
  type StoryCommand,
  type StorySnapshot,
} from "../contracts.ts"
import { CONDUCTOR } from "./dialogue/conductor.ts"
import type { Lines, StopDialogue } from "./dialogue/dialogue.types.ts"
import { ENDINGS } from "./dialogue/endings.ts"
import { HACHIMAN } from "./dialogue/hachiman.ts"
import { KOEN, KOEN_BLACKOUT, KOEN_WINDOW } from "./dialogue/koen.ts"
import { KUROKAWA } from "./dialogue/kurokawa.ts"
import { MINATO, MINATO_LURK } from "./dialogue/minato.ts"
import { ITEM_NAMES, PROMPT_NAMES } from "./dialogue/names.ts"
import { OBJECTIVES } from "./dialogue/objectives.ts"
import { PROLOGUE } from "./dialogue/prologue.ts"
import {
  AMBIENCE,
  type Marker,
  PROMPT,
  STALKER,
  STAMPS_AT_START,
  STAY,
  STOP_LEVELS,
  STOPS,
  type StopLevel,
  TIMING,
} from "./story.config.ts"
import type { Phase, StoryState } from "./story.types.ts"

const STOP_DIALOGUE: Record<StopLevel, StopDialogue> = { hachiman: HACHIMAN, koen: KOEN, minato: MINATO }

/** What the stalker does while a stop is open. She gets bolder each stop. */
const STOP_STALKER: Record<StopLevel, StalkerMode> = {
  hachiman: { mode: "stand", at: "platform-far" satisfies Marker },
  koen: { mode: "hidden" },
  minato: { mode: "lurk", speed: STALKER.lurkSpeed },
}

function isStop(level: LevelId): level is StopLevel {
  return (STOP_LEVELS as readonly LevelId[]).includes(level)
}

/** An entity's current action: the prompt shown and what pressing F does. */
interface Action {
  readonly prompt: string
  run(): StoryCommand[]
}

const say = (lines: Lines): StoryCommand[] => (lines.length === 0 ? [] : [{ type: "dialogue", lines }])
const freeze = (frozen: boolean): StoryCommand => ({ type: "freeze", frozen })
const at = (marker: Marker): string => marker

export function createStory(save?: SaveData): Story {
  const s: StoryState = {
    level: save?.level ?? "prologue",
    phase: "board",
    stamps: [],
    holding: null,
    objective: "",
    finalStamp: false,
    stalkerHunting: false,
    platformSeen: false,
    windowSeen: false,
    chatter: 0,
    stayArmed: false,
    stillSeconds: 0,
  }

  const objective = (text: string): StoryCommand => {
    s.objective = text
    return { type: "objective", text }
  }

  const stalker = (mode: StalkerMode): StoryCommand => {
    s.stalkerHunting = mode.mode === "lurk" || mode.mode === "chase"
    return { type: "stalker", stalker: mode }
  }

  const levelLights = (): StoryCommand => {
    const a = AMBIENCE[s.level]
    return { type: "lights", level: a.light, flicker: a.flicker }
  }

  const levelRain = (): StoryCommand => ({ type: "rain", intensity: AMBIENCE[s.level].rain })

  const resetStay = (): void => {
    s.stayArmed = false
    s.stillSeconds = 0
  }

  /** Resets per-level state and returns the commands that open the level. Save comes right after load. */
  function levelStart(level: LevelId): StoryCommand[] {
    s.level = level
    s.stamps = [...STAMPS_AT_START[level]]
    s.holding = null
    s.finalStamp = false
    s.platformSeen = false
    s.windowSeen = false
    resetStay()
    const open: StoryCommand[] = [
      { type: "load-level", level },
      { type: "save" },
      freeze(true),
      { type: "hold", item: null },
      levelLights(),
      levelRain(),
      { type: "doors", open: false },
    ]
    if (level === "prologue") {
      s.phase = "board"
      return [
        ...open,
        stalker({ mode: "hidden" }),
        objective(OBJECTIVES.prologue.wait),
        { type: "tram", moving: true },
        ...say(PROLOGUE.intro),
        { type: "wait", seconds: TIMING.prologueArrive },
        { type: "tram", moving: false },
        { type: "doors", open: true },
        ...say(PROLOGUE.arrival),
        freeze(false),
        objective(OBJECTIVES.prologue.board),
      ]
    }
    if (level === "kurokawa") {
      s.phase = "reveal"
      return [
        ...open,
        stalker({ mode: "hidden" }),
        { type: "tram", moving: true },
        { type: "entity", id: "conductor", visible: true, at: at("conductor-post"), sprite: "conductor" },
        { type: "entity", id: "brake", visible: true },
        ...say(KUROKAWA.arrival),
        freeze(false),
        objective(OBJECTIVES.kurokawa.reveal),
      ]
    }
    s.phase = "talk"
    const stop = STOPS[level]
    return [
      ...open,
      { type: "tram", moving: true },
      stalker({ mode: "hidden" }),
      { type: "entity", id: "conductor", visible: true, at: at("conductor-post"), sprite: "conductor" },
      { type: "entity", id: stop.owner, visible: true, sprite: stop.ownerSprite },
      { type: "entity", id: stop.item, visible: false },
      ...say(STOP_DIALOGUE[level].arrival),
      { type: "tram", moving: false },
      { type: "doors", open: true },
      ...(level === "minato" ? say(MINATO_LURK) : []),
      freeze(false),
      stalker(STOP_STALKER[level]),
      objective(OBJECTIVES[level].talk),
    ]
  }

  function board(): StoryCommand[] {
    return [
      freeze(true),
      objective(OBJECTIVES.prologue.riding),
      { type: "doors", open: false },
      { type: "tram", moving: true },
      ...say(PROLOGUE.boarding),
      { type: "lights", level: 0, flicker: false },
      { type: "wait", seconds: TIMING.afterDoors },
      ...levelStart("hachiman"),
    ]
  }

  function ask(level: StopLevel): StoryCommand[] {
    const stop = STOPS[level]
    s.phase = "find"
    const wake: StoryCommand[] =
      stop.ownerTalkSprite === null ? [] : [{ type: "entity", id: stop.owner, sprite: stop.ownerTalkSprite }]
    const blackout: StoryCommand[] =
      level === "koen"
        ? [
            { type: "lights", level: TIMING.blackoutLight, flicker: false },
            stalker({ mode: "stand", at: at("aisle-far") }),
            { type: "wait", seconds: TIMING.koenBlackout },
            stalker({ mode: "hidden" }),
            levelLights(),
            ...say(KOEN_BLACKOUT),
          ]
        : []
    return [
      ...wake,
      ...say(STOP_DIALOGUE[level].ask),
      { type: "entity", id: stop.item, visible: true },
      ...blackout,
      objective(OBJECTIVES[level].find),
    ]
  }

  function pickUp(level: StopLevel): StoryCommand[] {
    const stop = STOPS[level]
    const lines = STOP_DIALOGUE[level]
    s.phase = "return"
    s.holding = stop.item
    const take: StoryCommand[] = [
      { type: "entity", id: stop.item, visible: false },
      { type: "hold", item: stop.item },
    ]
    if (stop.pickupScare === null) {
      return [...take, ...say(lines.pickup), objective(OBJECTIVES[level].return)]
    }
    return [
      freeze(true),
      ...take,
      { type: "rain", intensity: TIMING.preScareRain },
      { type: "lights", level: TIMING.flickerLight, flicker: true },
      ...say(lines.pickup),
      { type: "scare", id: stop.pickupScare },
      levelLights(),
      levelRain(),
      ...say(lines.afterPickup),
      freeze(false),
      objective(OBJECTIVES[level].return),
    ]
  }

  /** The scare (or fake-out) after the doors close, by stop. */
  function departScare(level: StopLevel): StoryCommand[] {
    switch (level) {
      case "hachiman":
        return [
          stalker({ mode: "stand", at: at("aisle-near") }),
          { type: "scare", id: "blackout-woman" },
          stalker({ mode: "hidden" }),
        ]
      case "koen":
        return [
          { type: "lights", level: TIMING.blackoutLight, flicker: false },
          { type: "wait", seconds: TIMING.koenBlackout },
        ]
      case "minato":
        return [
          { type: "entity", id: "conductor", sprite: "conductor-back" },
          { type: "scare", id: "conductor-face" },
          { type: "entity", id: "conductor", sprite: "conductor-noface" },
        ]
    }
  }

  function giveBack(level: StopLevel): StoryCommand[] {
    const stop = STOPS[level]
    const lines = STOP_DIALOGUE[level]
    s.holding = null
    s.stamps = [...s.stamps.filter((id) => id !== stop.item), stop.item]
    return [
      freeze(true),
      stalker({ mode: "hidden" }),
      { type: "hold", item: null },
      ...say(lines.memory),
      { type: "stamp" },
      ...say(CONDUCTOR.stamp),
      { type: "entity", id: stop.owner, at: at("owner-exit"), fadeOut: TIMING.ownerFade },
      ...say(lines.farewell),
      { type: "wait", seconds: TIMING.ownerFade },
      objective(OBJECTIVES[level].depart),
      ...say(CONDUCTOR.doorsClosing),
      { type: "doors", open: false },
      { type: "tram", moving: true },
      { type: "wait", seconds: TIMING.afterDoors },
      { type: "rain", intensity: TIMING.preScareRain },
      { type: "lights", level: TIMING.flickerLight, flicker: true },
      ...say(lines.depart),
      ...departScare(level),
      levelLights(),
      ...say(lines.afterScare),
      ...levelStart(stop.next),
    ]
  }

  function chatter(): StoryCommand[] {
    const all = CONDUCTOR.chatter
    const lines = all[s.chatter % all.length] ?? []
    s.chatter += 1
    return say(lines)
  }

  function reveal(): StoryCommand[] {
    s.phase = "run"
    return [freeze(true), ...say(KUROKAWA.reveal), freeze(false), objective(OBJECTIVES.kurokawa.run)]
  }

  function chase(): StoryCommand[] {
    const told = s.phase === "reveal" ? say(KUROKAWA.reveal) : []
    s.phase = "chase"
    resetStay()
    return [
      freeze(true),
      ...told,
      { type: "rain", intensity: TIMING.preScareRain },
      { type: "scare", id: "final-chase" },
      { type: "lights", level: TIMING.chaseLight, flicker: true },
      ...say(KUROKAWA.scream),
      stalker({ mode: "chase", speed: STALKER.chaseSpeed }),
      freeze(false),
      objective(OBJECTIVES.kurokawa.chase),
    ]
  }

  function trueEnding(): StoryCommand[] {
    s.phase = "ended"
    s.finalStamp = true
    return [
      freeze(true),
      stalker({ mode: "stand", at: at("behind-player") }),
      ...say(KUROKAWA.brake),
      { type: "tram", moving: false },
      { type: "wait", seconds: TIMING.brakeSettle },
      { type: "lights", level: 1, flicker: false },
      ...say(KUROKAWA.thanks),
      { type: "stamp" },
      { type: "rain", intensity: 0 },
      objective(OBJECTIVES.kurokawa.stopped),
      ...say(ENDINGS.true),
      { type: "ending", id: "true" },
    ]
  }

  function stayEnding(): StoryCommand[] {
    s.phase = "ended"
    return [
      freeze(true),
      objective(OBJECTIVES.stay),
      { type: "wait", seconds: TIMING.staySettle },
      ...say(ENDINGS.stay),
      { type: "ending", id: "stay" },
    ]
  }

  const hasAllStamps = (): boolean => ITEM_IDS.every((id) => s.stamps.includes(id))
  const talkTo = (name: string): string => `${PROMPT.key} ${PROMPT.talk} ${name}`

  /** The single source of truth for both prompts and interactions. */
  function actionFor(entity: EntityId): Action | null {
    const level = s.level
    const phase: Phase = s.phase
    if (isStop(level)) {
      const stop = STOPS[level]
      if (entity === stop.owner) {
        const name = PROMPT_NAMES[stop.owner]
        if (phase === "talk") return { prompt: talkTo(name), run: () => ask(level) }
        if (phase === "find") return { prompt: talkTo(name), run: () => say(STOP_DIALOGUE[level].remind) }
        if (phase === "return" && s.holding === stop.item) {
          return {
            prompt: `${PROMPT.key} ${PROMPT.give} ${ITEM_NAMES[stop.item]} to ${name}`,
            run: () => giveBack(level),
          }
        }
        return null
      }
      if (entity === stop.item && phase === "find") {
        return { prompt: `${PROMPT.key} ${PROMPT.pickUp} ${ITEM_NAMES[stop.item]}`, run: () => pickUp(level) }
      }
      if (entity === "conductor" && (phase === "talk" || phase === "find" || phase === "return")) {
        return { prompt: talkTo(PROMPT_NAMES.conductor), run: chatter }
      }
      return null
    }
    if (level === "kurokawa") {
      if (entity === "conductor" && phase === "reveal") {
        return { prompt: talkTo(PROMPT_NAMES.conductor), run: reveal }
      }
      if (entity === "conductor" && phase === "run") {
        return { prompt: talkTo(PROMPT_NAMES.conductor), run: () => say(KUROKAWA.urge) }
      }
      if (entity === "brake" && (phase === "run" || phase === "chase") && hasAllStamps()) {
        return { prompt: `${PROMPT.key} ${PROMPT.brake}`, run: trueEnding }
      }
    }
    return null
  }

  function onTrigger(event: Extract<GameEvent, { type: "trigger" }>): StoryCommand[] {
    if (event.level !== s.level) return []
    const level = s.level
    switch (event.id) {
      case "board":
        return level === "prologue" && s.phase === "board" ? board() : []
      case "platform":
        if (isStop(level) && s.phase === "find" && !s.platformSeen) {
          s.platformSeen = true
          return say(STOP_DIALOGUE[level].platform)
        }
        return []
      case "aboard":
        return []
      case "window-gaze":
        if (level === "koen" && !s.windowSeen && s.phase !== "over" && s.phase !== "ended") {
          s.windowSeen = true
          return [
            { type: "rain", intensity: TIMING.preScareRain },
            { type: "scare", id: "window-face" },
            levelRain(),
            ...say(KOEN_WINDOW),
          ]
        }
        return []
      case "chase-start":
        return level === "kurokawa" && (s.phase === "reveal" || s.phase === "run") ? chase() : []
      case "cab":
        return level === "kurokawa" && s.phase === "chase" ? [objective(OBJECTIVES.kurokawa.cab)] : []
    }
  }

  function onTick(dt: number, speed: number): StoryCommand[] {
    if (s.level !== "kurokawa" || (s.phase !== "reveal" && s.phase !== "run")) return []
    if (speed > STAY.stillSpeed) {
      s.stayArmed = true
      s.stillSeconds = 0
      return []
    }
    if (!s.stayArmed) return []
    s.stillSeconds += dt
    return s.stillSeconds >= STAY.seconds ? stayEnding() : []
  }

  function onCaught(): StoryCommand[] {
    if (!s.stalkerHunting || s.phase === "over" || s.phase === "ended") return []
    s.phase = "over"
    return [
      freeze(true),
      { type: "scare", id: "caught" },
      stalker({ mode: "hidden" }),
      objective(OBJECTIVES.caught),
      { type: "game-over" },
    ]
  }

  return {
    start: () => levelStart(s.level),
    handle: (event) => {
      if (s.phase === "ended") return []
      if (s.phase === "over") return event.type === "retry" ? levelStart(s.level) : []
      switch (event.type) {
        case "trigger":
          return onTrigger(event)
        case "interact": {
          if (s.level === "kurokawa") resetStay()
          return actionFor(event.entity)?.run() ?? []
        }
        case "caught":
          return onCaught()
        case "tick":
          return onTick(event.dt, event.speed)
        case "retry":
          return []
      }
    },
    promptFor: (entity) => actionFor(entity)?.prompt ?? null,
    snapshot: (): StorySnapshot => ({
      level: s.level,
      stamps: s.stamps.length + (s.finalStamp ? 1 : 0),
      holding: s.holding,
      objective: s.objective,
    }),
    serialize: (): SaveData => ({ version: 1, level: s.level, stamps: [...s.stamps] }),
  }
}
