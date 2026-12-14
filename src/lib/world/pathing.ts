import type { LevelGrid } from "../contracts.ts"
import type { Cell } from "./grid.ts"

const STEPS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const

/**
 * Breadth-first search over cells for which `passable` holds. Returns the first cell to step to
 * from `from` toward `to`, `from` itself when already there, or null when `to` cannot be reached.
 */
export function nextStep(
  grid: LevelGrid,
  from: Cell,
  to: Cell,
  passable: (col: number, row: number) => boolean,
): Cell | null {
  const index = (c: number, r: number): number => r * grid.columns + c
  const start = index(from[0], from[1])
  const goal = index(to[0], to[1])
  if (start === goal) return from
  const previous = new Int32Array(grid.columns * grid.rows).fill(-1)
  previous[start] = start
  const queue: number[] = [start]
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head] ?? start
    if (current === goal) break
    const col = current % grid.columns
    const row = Math.floor(current / grid.columns)
    for (const [dc, dr] of STEPS) {
      const c = col + dc
      const r = row + dr
      if (c < 0 || r < 0 || c >= grid.columns || r >= grid.rows) continue
      const next = index(c, r)
      if (previous[next] !== -1 || !passable(c, r)) continue
      previous[next] = current
      queue.push(next)
    }
  }
  if (previous[goal] === -1) return null
  let step = goal
  while ((previous[step] ?? start) !== start) step = previous[step] ?? start
  return [step % grid.columns, Math.floor(step / grid.columns)]
}

/** Every cell reachable from `from`, as flat indices. */
export function reachable(grid: LevelGrid, from: Cell, passable: (col: number, row: number) => boolean): Set<number> {
  const seen = new Set<number>([from[1] * grid.columns + from[0]])
  const queue: Cell[] = [from]
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head]
    if (cell === undefined) break
    for (const [dc, dr] of STEPS) {
      const c = cell[0] + dc
      const r = cell[1] + dr
      const key = r * grid.columns + c
      if (c < 0 || r < 0 || c >= grid.columns || r >= grid.rows || seen.has(key) || !passable(c, r)) continue
      seen.add(key)
      queue.push([c, r])
    }
  }
  return seen
}
