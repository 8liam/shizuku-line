import type { LevelGrid, TextureId, TriggerDef } from "../contracts.ts"
import { forwardOf } from "./angles.ts"
import { cellOf, isSolid, wallAt, type Cell } from "./grid.ts"

const DEG = Math.PI / 180
import { SESSION } from "./world.config.ts"

/** Live state of one trigger during a level. */
export interface TriggerState {
  readonly def: TriggerDef
  /** Fires only on entering: false while the player is still inside from before. */
  armed: boolean
  dwell: number
  fired: boolean
}

export function insideTrigger(def: TriggerDef, cell: Cell): boolean {
  const [c, r] = cell
  const minC = Math.min(def.from[0], def.to[0])
  const maxC = Math.max(def.from[0], def.to[0])
  const minR = Math.min(def.from[1], def.to[1])
  const maxR = Math.max(def.from[1], def.to[1])
  return c >= minC && c <= maxC && r >= minR && r <= maxR
}

/**
 * Is the player looking at a wall with this texture, close by, within the facing cone of square on?
 * Marches a ray along the view to the first solid cell and checks the face it crossed.
 */
export function facingWall(grid: LevelGrid, x: number, z: number, yaw: number, texture: TextureId): boolean {
  const forward = forwardOf(yaw)
  const square = Math.cos(SESSION.facingConeDeg * DEG)
  let previous = cellOf(x, z)
  for (let d = SESSION.facingStep; d <= SESSION.facingReach; d += SESSION.facingStep) {
    const cell = cellOf(x + forward.x * d, z + forward.z * d)
    if (cell[0] === previous[0] && cell[1] === previous[1]) continue
    if (!isSolid(grid, cell[0], cell[1])) {
      previous = cell
      continue
    }
    if (wallAt(grid, cell[0], cell[1]) !== texture) return false
    const acrossColumns = cell[0] !== previous[0]
    const acrossRows = cell[1] !== previous[1]
    if (acrossColumns === acrossRows) return false
    return Math.abs(acrossColumns ? forward.x : forward.z) >= square
  }
  return false
}

export function createTriggers(defs: readonly TriggerDef[], spawn: Cell): TriggerState[] {
  return defs.map((def) => ({ def, armed: !insideTrigger(def, spawn), dwell: 0, fired: false }))
}

/** Advances every trigger one tick. Returns the triggers that fired. */
export function updateTriggers(
  triggers: readonly TriggerState[],
  dt: number,
  cell: Cell,
  isFacing: (texture: TextureId) => boolean,
): TriggerDef[] {
  const fired: TriggerDef[] = []
  for (const trigger of triggers) {
    const inside = insideTrigger(trigger.def, cell)
    if (!inside) {
      trigger.armed = true
      trigger.dwell = 0
      continue
    }
    const once = trigger.def.once ?? true
    if (!trigger.armed || (once && trigger.fired)) continue
    const facing = trigger.def.facing
    if (facing !== undefined && !isFacing(facing)) {
      trigger.dwell = 0
      continue
    }
    trigger.dwell += dt
    if (trigger.dwell >= (trigger.def.dwellSeconds ?? 0)) {
      trigger.fired = true
      trigger.armed = false
      trigger.dwell = 0
      fired.push(trigger.def)
    }
  }
  return fired
}
