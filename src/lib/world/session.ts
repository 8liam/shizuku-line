import { HULL_HALF_WIDTH, PlayerController, vec3 } from "@unsurf/cs-movement"
import type {
  EntityId,
  GameEvent,
  LevelDef,
  LevelGrid,
  LevelId,
  RenderView,
  ScareOverlay,
  Session,
  SessionInput,
  SpriteId,
  SpriteInstance,
  StalkerMode,
  WorldCommand,
} from "../contracts.ts"
import type { Settings } from "../settings/settings.schema.ts"
import { GAME, INPUT, WORLD } from "../../game.config.ts"
import { angleOff, forwardOf, wrapDegrees } from "./angles.ts"
import { buildCollision, type LevelCollision } from "./collision.ts"
import { flickerAt } from "./flicker.ts"
import { cellCentre, cellOf, compileLevelWithDoors, isSolid, type Cell } from "./grid.ts"
import { LEVELS } from "./levels/levels.ts"
import { BEHIND_PLAYER } from "./levels/markers.ts"
import { movementSettings } from "./movement.config.ts"
import { nextStep } from "./pathing.ts"
import { createTriggers, facingWall, updateTriggers, type TriggerState } from "./triggers.ts"
import { AUTO_DOOR_LEVELS, AUTO_DOOR_RANGE, SESSION, SWAY } from "./world.config.ts"

interface EntityState {
  readonly id: EntityId
  x: number
  z: number
  sprite: SpriteId
  visible: boolean
  alpha: number
  fade: { readonly total: number; left: number } | null
}

interface StalkerState {
  mode: StalkerMode
  /** Seconds spent waiting at the closed door cell `doorCell`. */
  doorWait: number
  doorCell: number
}

/** Everything that resets on load-level. */
interface LevelState {
  readonly def: LevelDef
  readonly grid: LevelGrid
  readonly doors: readonly number[]
  readonly autoDoors: boolean
  readonly collision: LevelCollision
  readonly player: PlayerController
  readonly entities: Map<EntityId, EntityState>
  readonly triggers: TriggerState[]
  /** Side doors: open or shut. Gangway doors: unlocked or locked. */
  doorsOpen: boolean
  caughtLatched: boolean
  stalker: StalkerState
}

const NEUTRAL_INPUT: SessionInput = {
  forward: false,
  back: false,
  left: false,
  right: false,
  jump: false,
  duck: false,
  turn: 0,
  look: 0,
}

const TAU = Math.PI * 2

function loadLevel(id: LevelId): LevelState {
  const def = LEVELS[id]
  const { grid, doors } = compileLevelWithDoors(def)
  const autoDoors = AUTO_DOOR_LEVELS.includes(id)
  const collision = buildCollision(grid, doors)
  const spawn = cellCentre(def.spawn.cell)
  const player = new PlayerController(collision.world, movementSettings(), vec3(spawn.x, SESSION.spawnLift, spawn.z))
  player.yaw = def.spawn.yaw
  player.pitch = 0
  const entities = new Map<EntityId, EntityState>()
  for (const spawned of def.entities) {
    const at = cellCentre(spawned.cell)
    entities.set(spawned.id, {
      id: spawned.id,
      x: at.x,
      z: at.z,
      sprite: spawned.sprite,
      visible: spawned.visible,
      alpha: 1,
      fade: null,
    })
  }
  const state: LevelState = {
    def,
    grid,
    doors,
    autoDoors,
    collision,
    player,
    entities,
    triggers: createTriggers(def.triggers, def.spawn.cell),
    doorsOpen: autoDoors,
    caughtLatched: false,
    stalker: { mode: { mode: "hidden" }, doorWait: 0, doorCell: -1 },
  }
  return state
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Creates a world session on a level: collision, cs-movement player, entities, triggers. */
export function createSession(level: LevelId): Session {
  let state = loadLevel(level)
  let time = 0
  let accumulator = 0
  let lightLevel = 1
  let flicker = false
  let tramMoving = false
  let rainIntensity = 1
  let frozen = false

  const playerCell = (): Cell => cellOf(state.player.origin.x, state.player.origin.z)

  const lights = (): number => lightLevel * (flicker ? flickerAt(time) : 1)

  const hullOverlapsCell = (index: number): boolean => {
    const col = index % state.grid.columns
    const row = Math.floor(index / state.grid.columns)
    const s = WORLD.cellSize
    const { x, z } = state.player.origin
    return x + HULL_HALF_WIDTH > col * s && x - HULL_HALF_WIDTH < (col + 1) * s && z + HULL_HALF_WIDTH > row * s && z - HULL_HALF_WIDTH < (row + 1) * s
  }

  const doorWanted = (index: number): boolean => {
    if (!state.autoDoors) return state.doorsOpen
    if (!state.doorsOpen) return false
    const centre = cellCentre([index % state.grid.columns, Math.floor(index / state.grid.columns)])
    return Math.hypot(centre.x - state.player.origin.x, centre.z - state.player.origin.z) < AUTO_DOOR_RANGE
  }

  /** Opens and shuts door cells to match what is wanted. Never shuts a door on the player. */
  const syncDoors = (): void => {
    let changed = false
    for (const index of state.doors) {
      const open = state.grid.solid[index] === 0
      const want = doorWanted(index)
      if (want && !open) {
        state.grid.solid[index] = 0
        changed = true
      } else if (!want && open && !hullOverlapsCell(index)) {
        state.grid.solid[index] = 1
        changed = true
      }
    }
    if (changed) state.collision.sync()
  }

  /** The walkable cell nearest a point about `behindCells` behind the player. */
  const behindPlayer = (): Cell => {
    const forward = forwardOf(state.player.yaw)
    const distance = SESSION.behindCells * WORLD.cellSize
    const aimX = state.player.origin.x - forward.x * distance
    const aimZ = state.player.origin.z - forward.z * distance
    const [aimC, aimR] = cellOf(aimX, aimZ)
    const own = playerCell()
    let best: Cell = own
    let bestDistance = Number.POSITIVE_INFINITY
    const range = SESSION.behindSearchCells
    for (let r = aimR - range; r <= aimR + range; r++) {
      for (let c = aimC - range; c <= aimC + range; c++) {
        if (isSolid(state.grid, c, r) || (c === own[0] && r === own[1])) continue
        const centre = cellCentre([c, r])
        const d = Math.hypot(centre.x - aimX, centre.z - aimZ)
        if (d < bestDistance) {
          bestDistance = d
          best = [c, r]
        }
      }
    }
    return best
  }

  const resolveMarker = (name: string): Cell | null => {
    if (name === BEHIND_PLAYER) return behindPlayer()
    return state.def.markers[name] ?? null
  }

  const entityFor = (id: EntityId): EntityState => {
    const existing = state.entities.get(id)
    if (existing !== undefined) return existing
    const at = cellCentre(state.def.spawn.cell)
    const created: EntityState = { id, x: at.x, z: at.z, sprite: id, visible: false, alpha: 1, fade: null }
    state.entities.set(id, created)
    return created
  }

  const placeAt = (entity: EntityState, marker: string): void => {
    const cell = resolveMarker(marker)
    if (cell === null) return
    const centre = cellCentre(cell)
    entity.x = centre.x
    entity.z = centre.z
  }

  const applyStalker = (mode: StalkerMode): void => {
    const woman = entityFor("woman")
    state.stalker = { mode, doorWait: 0, doorCell: -1 }
    state.caughtLatched = false
    woman.fade = null
    woman.alpha = 1
    switch (mode.mode) {
      case "hidden":
        woman.visible = false
        break
      case "stand":
        placeAt(woman, mode.at)
        woman.visible = true
        break
      case "lurk":
      case "chase":
        woman.visible = true
        break
    }
  }

  const stalkerPassable = (col: number, row: number): boolean =>
    !isSolid(state.grid, col, row) || state.doors.includes(row * state.grid.columns + col)

  /** Moves the stalker toward the player. Returns true when she catches them. */
  const updateStalker = (dt: number): boolean => {
    const { mode } = state.stalker
    if (mode.mode !== "lurk" && mode.mode !== "chase") return false
    const woman = entityFor("woman")
    const px = state.player.origin.x
    const pz = state.player.origin.z
    const moving = mode.mode === "chase" || lights() < SESSION.lurkLightThreshold
    if (moving) {
      const from = cellOf(woman.x, woman.z)
      const step = nextStep(state.grid, from, playerCell(), stalkerPassable)
      let targetX = px
      let targetZ = pz
      let blocked = false
      if (step !== null && (step[0] !== from[0] || step[1] !== from[1])) {
        const centre = cellCentre(step)
        targetX = centre.x
        targetZ = centre.z
        const index = step[1] * state.grid.columns + step[0]
        if (state.grid.solid[index] === 1) {
          if (state.stalker.doorCell !== index) {
            state.stalker.doorCell = index
            state.stalker.doorWait = 0
          }
          state.stalker.doorWait += dt
          blocked = state.stalker.doorWait < SESSION.stalkerDoorDelay
        }
      }
      if (!blocked) {
        const dx = targetX - woman.x
        const dz = targetZ - woman.z
        const length = Math.hypot(dx, dz)
        const move = Math.min(length, mode.speed * dt)
        if (length > 0) {
          woman.x += (dx / length) * move
          woman.z += (dz / length) * move
        }
      }
    }
    return Math.hypot(woman.x - px, woman.z - pz) < SESSION.catchDistance
  }

  const updateFades = (dt: number): void => {
    for (const entity of state.entities.values()) {
      if (entity.fade === null) continue
      entity.fade.left -= dt
      entity.alpha = clamp(entity.fade.left / entity.fade.total, 0, 1)
      if (entity.fade.left <= 0) {
        entity.fade = null
        entity.visible = false
        entity.alpha = 1
      }
    }
  }

  const tick = (input: SessionInput, settings: Settings, events: GameEvent[]): void => {
    const dt = GAME.tickSeconds
    time += dt
    const used = frozen ? NEUTRAL_INPUT : input
    const { player } = state
    player.input.forward = used.forward
    player.input.back = used.back
    player.input.left = used.left
    player.input.right = used.right
    player.input.jump = used.jump
    player.input.duck = used.duck
    player.yaw = wrapDegrees(player.yaw + used.turn * INPUT.turnDegPerSec * settings.turnSpeed * dt)
    player.pitch = clamp(
      player.pitch + used.look * INPUT.pitchDegPerSec * settings.lookSensitivity * dt,
      -INPUT.maxPitchDeg,
      INPUT.maxPitchDeg,
    )
    player.tick(dt)
    syncDoors()
    updateFades(dt)
    // A frozen player cannot run, so the stalker holds still too.
    if (!frozen && updateStalker(dt) && !state.caughtLatched) {
      state.caughtLatched = true
      events.push({ type: "caught" })
    }
    const cell = playerCell()
    const fired = updateTriggers(state.triggers, dt, cell, (texture) =>
      facingWall(state.grid, player.origin.x, player.origin.z, player.yaw, texture),
    )
    for (const trigger of fired) events.push({ type: "trigger", id: trigger.id, level: state.def.id })
  }

  const applyEntity = (command: Extract<WorldCommand, { type: "entity" }>): void => {
    const entity = entityFor(command.id)
    if (command.at !== undefined) placeAt(entity, command.at)
    if (command.sprite !== undefined) entity.sprite = command.sprite
    if (command.visible !== undefined) {
      entity.visible = command.visible
      entity.fade = null
      entity.alpha = 1
    }
    if (command.fadeOut !== undefined) {
      if (command.fadeOut <= 0) {
        entity.visible = false
        entity.fade = null
      } else {
        entity.fade = { total: command.fadeOut, left: command.fadeOut }
      }
    }
  }

  const sprites = (): SpriteInstance[] => {
    const list: SpriteInstance[] = []
    for (const entity of state.entities.values()) {
      if (!entity.visible) continue
      list.push({ sprite: entity.sprite, x: entity.x, z: entity.z, y: 0, scale: 1, alpha: entity.alpha })
    }
    for (const prop of state.def.props) {
      const centre = cellCentre(prop.cell)
      list.push({ sprite: prop.sprite, x: centre.x, z: centre.z, y: prop.lift ?? 0, scale: 1, alpha: 1 })
    }
    return list
  }

  /** No solid cell between the player and a point, sampled along the segment. */
  const lineOfSight = (x: number, z: number): boolean => {
    const ox = state.player.origin.x
    const oz = state.player.origin.z
    const length = Math.hypot(x - ox, z - oz)
    const samples = Math.ceil(length / SESSION.sightStep)
    for (let i = 1; i < samples; i++) {
      const t = i / samples
      const [c, r] = cellOf(ox + (x - ox) * t, oz + (z - oz) * t)
      if (isSolid(state.grid, c, r)) return false
    }
    return true
  }

  return {
    get level() {
      return state.def.id
    },
    get grid() {
      return state.grid
    },
    get player() {
      return { speed: state.player.horizontalSpeed, onGround: state.player.onGround }
    },

    step(dt, input, settings) {
      const events: GameEvent[] = []
      accumulator += Math.max(0, dt)
      let ticks = 0
      while (accumulator >= GAME.tickSeconds && ticks < GAME.maxTicksPerFrame) {
        tick(input, settings, events)
        accumulator -= GAME.tickSeconds
        ticks++
      }
      if (accumulator >= GAME.tickSeconds) accumulator = 0
      events.push({ type: "tick", dt, speed: state.player.horizontalSpeed })
      return events
    },

    apply(command) {
      switch (command.type) {
        case "load-level":
          state = loadLevel(command.level)
          accumulator = 0
          frozen = false
          return
        case "doors":
          // Gangway doors run themselves, so the story can never lock the way to the cab.
          if (state.autoDoors) return
          state.doorsOpen = command.open
          syncDoors()
          return
        case "entity":
          applyEntity(command)
          return
        case "stalker":
          applyStalker(command.stalker)
          return
        case "lights":
          lightLevel = clamp(command.level, 0, 1)
          flicker = command.flicker
          return
        case "tram":
          tramMoving = command.moving
          return
        case "rain":
          rainIntensity = clamp(command.intensity, 0, 1)
          return
        case "freeze":
          frozen = command.frozen
          return
      }
    },

    focus() {
      const { player } = state
      let best: EntityId | null = null
      let bestDistance = Number.POSITIVE_INFINITY
      for (const entity of state.entities.values()) {
        if (!entity.visible) continue
        const dx = entity.x - player.origin.x
        const dz = entity.z - player.origin.z
        const distance = Math.hypot(dx, dz)
        if (distance > WORLD.interactRange || distance >= bestDistance) continue
        if (distance > 0 && angleOff(player.yaw, dx, dz) > WORLD.interactConeDeg) continue
        if (!lineOfSight(entity.x, entity.z)) continue
        best = entity.id
        bestDistance = distance
      }
      return best
    },

    view(rain: number, overlay: ScareOverlay | null): RenderView {
      const { player } = state
      let x = player.origin.x
      let z = player.origin.z
      let y = player.origin.y + player.eyeHeight
      let yaw = player.yaw
      if (tramMoving) {
        const side = Math.sin(time * TAU * SWAY.sideHz) * SWAY.sideUnits
        const right = forwardOf(player.yaw - 90)
        x += right.x * side
        z += right.z * side
        y += Math.sin(time * TAU * SWAY.bobHz) * SWAY.bobUnits
        yaw += Math.sin(time * TAU * SWAY.sideHz) * SWAY.yawDeg
      }
      return {
        grid: state.grid,
        eye: { x, y, z },
        yaw,
        pitch: player.pitch,
        time,
        sprites: sprites(),
        lights: lights(),
        tramMoving,
        rain: clamp(rain * rainIntensity, 0, 1),
        overlay,
      }
    },
  }
}
