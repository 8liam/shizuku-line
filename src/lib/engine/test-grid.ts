import { TEXTURE_IDS, type LevelGrid, type TextureId } from "../contracts.ts"

/** Cell meanings for `buildGrid`. A solid tile needs `wall`, a walkable one `floor` and `ceiling`. */
export interface GridTile {
  readonly solid: boolean
  readonly wall?: TextureId
  readonly floor?: TextureId
  readonly ceiling?: TextureId
}

function index(id: TextureId | undefined): number {
  return id === undefined ? 0 : TEXTURE_IDS.indexOf(id)
}

/** Compiles a small character map to a LevelGrid, for tests and the demo. */
export function buildGrid(
  map: readonly string[],
  legend: Readonly<Record<string, GridTile>>,
  fog: number,
  fogFar: number,
): LevelGrid {
  const rows = map.length
  const columns = map[0]?.length ?? 0
  const size = rows * columns
  const grid = {
    columns,
    rows,
    solid: new Uint8Array(size),
    wall: new Uint8Array(size),
    floor: new Uint8Array(size),
    ceiling: new Uint8Array(size),
    fog,
    fogFar,
  }
  map.forEach((line, row) => {
    for (let col = 0; col < columns; col++) {
      const tile = legend[line[col] ?? "#"]
      if (tile === undefined) throw new Error(`grid: no legend for "${line[col] ?? ""}"`)
      const at = row * columns + col
      grid.solid[at] = tile.solid ? 1 : 0
      grid.wall[at] = index(tile.wall)
      grid.floor[at] = index(tile.floor)
      grid.ceiling[at] = index(tile.ceiling)
    }
  })
  return grid
}

/** A tram carriage beside a rainy platform with a torii, for tests and the demo. */
export const DEMO_MAP = [
  "########################",
  "#wwwwwwwwwwwwwwwwwwwwww#",
  "#bbbbbbbbbbbbbbbbbbbbbbc",
  "#......................c",
  "#bbbbbbbbbdbbbbbbbbbbbb#",
  "##ppppppppvpppppppppkk##",
  "#~~~~~~~ooooooo~~~~~~~~#",
  "#~~~~~~~ooooooo~~~~~~~~#",
  "#~~~~t~~ooooooo~~t~~~~~#",
  "#~~~~~~~ooooooo~~~~~~~~#",
  "##########ffff##########",
] as const

export const DEMO_LEGEND: Readonly<Record<string, GridTile>> = {
  "#": { solid: true, wall: "concrete" },
  w: { solid: true, wall: "tram-window" },
  b: { solid: false, floor: "wood-floor", ceiling: "tram-ceiling" },
  c: { solid: true, wall: "tram-cab" },
  ".": { solid: false, floor: "wood-floor", ceiling: "tram-ceiling" },
  d: { solid: false, floor: "wood-floor", ceiling: "tram-ceiling" },
  p: { solid: true, wall: "tram-window" },
  v: { solid: false, floor: "concrete-floor", ceiling: "sky" },
  k: { solid: true, wall: "konbini" },
  "~": { solid: false, floor: "water", ceiling: "sky" },
  o: { solid: false, floor: "concrete-floor", ceiling: "sky" },
  t: { solid: true, wall: "torii" },
  f: { solid: true, wall: "fence" },
}
