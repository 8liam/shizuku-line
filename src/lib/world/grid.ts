import { TEXTURE_IDS, type LevelDef, type LevelGrid, type TextureId, type TileDef } from "../contracts.ts"
import { WORLD } from "../../game.config.ts"
import { TILE_DEFAULTS } from "./world.config.ts"

export type Cell = readonly [col: number, row: number]

/** A compiled level plus the door cells the session toggles. */
export interface CompiledLevel {
  readonly grid: LevelGrid
  /** Flat indices (row * columns + col) of every door tile. */
  readonly doors: readonly number[]
}

function textureIndex(id: TextureId): number {
  return TEXTURE_IDS.indexOf(id)
}

function tileFor(def: LevelDef, char: string, col: number, row: number): TileDef {
  const tile = def.legend[char]
  if (tile === undefined) throw new Error(`${def.id}: unknown map character "${char}" at ${col},${row}`)
  return tile
}

/** Compiles a level and lists its doors. Doors start closed. */
export function compileLevelWithDoors(def: LevelDef): CompiledLevel {
  const rows = def.map.length
  const columns = def.map[0]?.length ?? 0
  if (rows === 0 || columns === 0) throw new Error(`${def.id}: empty map`)
  const size = rows * columns
  const solid = new Uint8Array(size)
  const wall = new Uint8Array(size)
  const floor = new Uint8Array(size)
  const ceiling = new Uint8Array(size)
  const doors: number[] = []
  def.map.forEach((line, row) => {
    if (line.length !== columns) throw new Error(`${def.id}: row ${row} has ${line.length} cells, expected ${columns}`)
    for (let col = 0; col < columns; col++) {
      const tile = tileFor(def, line.charAt(col), col, row)
      const index = row * columns + col
      solid[index] = tile.solid ? 1 : 0
      wall[index] = textureIndex(tile.wall ?? TILE_DEFAULTS.wall)
      floor[index] = textureIndex(tile.floor ?? TILE_DEFAULTS.floor)
      ceiling[index] = textureIndex(tile.ceiling ?? TILE_DEFAULTS.ceiling)
      if (tile.door === true) {
        solid[index] = 1
        doors.push(index)
      }
    }
  })
  return {
    grid: { columns, rows, solid, wall, floor, ceiling, fog: def.ambience.fog, fogFar: def.ambience.fogFar },
    doors,
  }
}

/** Compiles a level's map to flat arrays for the renderer. Doors start closed. */
export function compileLevel(def: LevelDef): LevelGrid {
  return compileLevelWithDoors(def).grid
}

export function inBounds(grid: LevelGrid, col: number, row: number): boolean {
  return col >= 0 && row >= 0 && col < grid.columns && row < grid.rows
}

/** True for solid cells and anything outside the map. */
export function isSolid(grid: LevelGrid, col: number, row: number): boolean {
  if (!inBounds(grid, col, row)) return true
  return grid.solid[row * grid.columns + col] === 1
}

export function wallAt(grid: LevelGrid, col: number, row: number): TextureId | null {
  if (!inBounds(grid, col, row)) return null
  return TEXTURE_IDS[grid.wall[row * grid.columns + col] ?? -1] ?? null
}

export function cellCentre(cell: Cell): { x: number; z: number } {
  return { x: (cell[0] + 0.5) * WORLD.cellSize, z: (cell[1] + 0.5) * WORLD.cellSize }
}

export function cellOf(x: number, z: number): Cell {
  return [Math.floor(x / WORLD.cellSize), Math.floor(z / WORLD.cellSize)]
}

/** The tile a level's map puts at a cell, or null outside the map. */
export function tileAt(def: LevelDef, col: number, row: number): TileDef | null {
  const char = def.map[row]?.charAt(col)
  if (char === undefined || char === "") return null
  return def.legend[char] ?? null
}
