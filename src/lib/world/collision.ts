import { brushFromAABB, vec3, World, type Brush } from "@unsurf/cs-movement"
import type { LevelGrid } from "../contracts.ts"
import { WORLD } from "../../game.config.ts"
import { isSolid } from "./grid.ts"

/** Collision geometry for one level: static walls, slabs, and door brushes that come and go. */
export interface LevelCollision {
  readonly world: World
  /** Rebuilds the solid list from the grid's current door states. */
  sync(): void
}

const NEIGHBOURS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const

function cellBrush(col: number, row: number): Brush {
  const s = WORLD.cellSize
  return brushFromAABB(vec3(col * s, 0, row * s), vec3((col + 1) * s, WORLD.wallHeight, (row + 1) * s))
}

/** Can the player ever touch this solid cell? Only if a non-solid or door cell borders it. */
function exposed(grid: LevelGrid, col: number, row: number, doors: ReadonlySet<number>): boolean {
  return NEIGHBOURS.some(([dc, dr]) => {
    const c = col + dc
    const r = row + dr
    if (c < 0 || r < 0 || c >= grid.columns || r >= grid.rows) return false
    return !isSolid(grid, c, r) || doors.has(r * grid.columns + c)
  })
}

export function buildCollision(grid: LevelGrid, doorCells: readonly number[]): LevelCollision {
  const doors = new Set(doorCells)
  const s = WORLD.cellSize
  const width = grid.columns * s
  const depth = grid.rows * s
  const fixed: Brush[] = [
    brushFromAABB(vec3(0, -WORLD.slabThickness, 0), vec3(width, 0, depth)),
    brushFromAABB(vec3(0, WORLD.wallHeight, 0), vec3(width, WORLD.wallHeight + WORLD.slabThickness, depth)),
  ]
  const doorBrushes = new Map<number, Brush>()
  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.columns; col++) {
      const index = row * grid.columns + col
      if (doors.has(index)) {
        doorBrushes.set(index, cellBrush(col, row))
      } else if (isSolid(grid, col, row) && exposed(grid, col, row, doors)) {
        fixed.push(cellBrush(col, row))
      }
    }
  }
  const world = new World()
  const sync = (): void => {
    const closed: Brush[] = []
    for (const [index, brush] of doorBrushes) {
      if (grid.solid[index] === 1) closed.push(brush)
    }
    world.solids = [...fixed, ...closed]
  }
  sync()
  return { world, sync }
}
