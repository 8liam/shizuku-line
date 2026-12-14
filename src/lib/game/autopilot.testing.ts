import { WORLD } from "../../game.config.ts"
import type { EntityId, LevelGrid, SessionInput, SpriteId, TriggerId } from "../contracts.ts"
import { LEVELS } from "../world/levels/levels.ts"
import type { GameRunner } from "./game-runner.types.ts"

/** One thing the autopilot does: walk into a trigger, or walk to an entity and interact. */
export type Goal = { readonly reach: TriggerId } | { readonly interact: EntityId }

const ENTITY_SPRITES: Record<EntityId, readonly SpriteId[]> = {
  conductor: ["conductor", "conductor-back", "conductor-noface"],
  tanabe: ["tanabe", "tanabe-awake"],
  mio: ["mio"],
  sora: ["sora"],
  woman: ["woman", "woman-run"],
  watch: ["watch"],
  phone: ["phone"],
  boot: ["boot"],
  brake: ["brake"],
}

type Cell = readonly [number, number]

function cellOf(x: number, z: number): Cell {
  return [Math.floor(x / WORLD.cellSize), Math.floor(z / WORLD.cellSize)]
}

function centre(cell: Cell): { x: number; z: number } {
  return { x: (cell[0] + 0.5) * WORLD.cellSize, z: (cell[1] + 0.5) * WORLD.cellSize }
}

/** Breadth-first path on open cells; returns the next cell to walk to, or null when there or stuck. */
function nextCell(grid: LevelGrid, from: Cell, to: Cell): Cell | null {
  const key = (c: number, r: number): number => r * grid.columns + c
  const start = key(from[0], from[1])
  const goal = key(to[0], to[1])
  if (start === goal) return null
  const previous = new Int32Array(grid.columns * grid.rows).fill(-1)
  previous[start] = start
  const queue = [start]
  for (let head = 0; head < queue.length; head++) {
    const at = queue[head] ?? 0
    if (at === goal) break
    const c = at % grid.columns
    const r = Math.floor(at / grid.columns)
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nc = c + dc
      const nr = r + dr
      if (nc < 0 || nr < 0 || nc >= grid.columns || nr >= grid.rows) continue
      const n = key(nc, nr)
      if (previous[n] !== -1) continue
      if (grid.solid[n] === 1 && n !== goal) continue
      previous[n] = at
      queue.push(n)
    }
  }
  if (previous[goal] === -1) return null
  let step = goal
  while ((previous[step] ?? start) !== start) step = previous[step] ?? start
  return [step % grid.columns, Math.floor(step / grid.columns)]
}

function wrap(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180
}

/** Input that turns toward (x, z) and walks there along open cells. */
function steer(runner: GameRunner, x: number, z: number, walk: boolean): SessionInput {
  const view = runner.view()
  const here = cellOf(view.eye.x, view.eye.z)
  const target = cellOf(x, z)
  const next = walk ? nextCell(view.grid, here, target) : null
  const aim = next === null ? { x, z } : centre(next)
  const desired = (Math.atan2(-(aim.x - view.eye.x), -(aim.z - view.eye.z)) * 180) / Math.PI
  const diff = wrap(desired - view.yaw)
  return {
    forward: walk && Math.abs(diff) < 35,
    back: false,
    left: false,
    right: false,
    jump: false,
    duck: false,
    turn: Math.abs(diff) < 2 ? 0 : Math.sign(diff),
    look: 0,
  }
}

function entityPosition(runner: GameRunner, entity: EntityId): { x: number; z: number } | null {
  const sprites = ENTITY_SPRITES[entity]
  const found = runner.view().sprites.find((s) => sprites.includes(s.sprite) && s.alpha > 0.5)
  return found === undefined ? null : { x: found.x, z: found.z }
}

/** Input for one frame toward a goal, and whether to press interact this frame. */
export function drive(runner: GameRunner, goal: Goal): { input: SessionInput; interact: boolean } {
  const view = runner.view()
  if ("reach" in goal) {
    const trigger = LEVELS[runner.level].triggers.find((t) => t.id === goal.reach)
    if (trigger === undefined) throw new Error(`no trigger ${goal.reach} in ${runner.level}`)
    const cell: Cell = [Math.round((trigger.from[0] + trigger.to[0]) / 2), Math.round((trigger.from[1] + trigger.to[1]) / 2)]
    const at = centre(cell)
    return { input: steer(runner, at.x, at.z, true), interact: false }
  }
  const at = entityPosition(runner, goal.interact)
  if (at === null) return { input: steer(runner, view.eye.x, view.eye.z, false), interact: false }
  const distance = Math.hypot(at.x - view.eye.x, at.z - view.eye.z)
  const focus = runner.focus()
  if (focus?.entity === goal.interact) return { input: steer(runner, at.x, at.z, false), interact: true }
  return { input: steer(runner, at.x, at.z, distance > WORLD.interactRange * 0.6), interact: false }
}

/** True when a reach goal's trigger rectangle holds the player. */
export function reached(runner: GameRunner, goal: Goal): boolean {
  if (!("reach" in goal)) return false
  const trigger = LEVELS[runner.level].triggers.find((t) => t.id === goal.reach)
  if (trigger === undefined) return false
  const view = runner.view()
  const [c, r] = cellOf(view.eye.x, view.eye.z)
  return c >= trigger.from[0] && c <= trigger.to[0] && r >= trigger.from[1] && r <= trigger.to[1]
}
