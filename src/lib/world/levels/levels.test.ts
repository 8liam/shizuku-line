import assert from "node:assert/strict"
import { test } from "node:test"
import { LEVEL_IDS, TEXTURE_IDS, type LevelDef, type TextureId } from "../../contracts.ts"
import { compileLevelWithDoors, isSolid, wallAt, type Cell } from "../grid.ts"
import { reachable } from "../pathing.ts"
import { LEVELS } from "./levels.ts"
import { REQUIRED_MARKERS } from "./markers.ts"

function cellsOf(def: LevelDef): { label: string; cell: Cell }[] {
  return [
    { label: "spawn", cell: def.spawn.cell },
    ...Object.entries(def.markers).map(([name, cell]) => ({ label: `marker ${name}`, cell })),
    ...def.entities.map((e) => ({ label: `entity ${e.id}`, cell: e.cell })),
    ...def.props.map((p) => ({ label: `prop ${p.sprite}`, cell: p.cell })),
    ...def.triggers.flatMap((t) => [
      { label: `trigger ${t.id} from`, cell: t.from },
      { label: `trigger ${t.id} to`, cell: t.to },
    ]),
  ]
}

function walls(def: LevelDef): Set<TextureId> {
  const { grid } = compileLevelWithDoors(def)
  const found = new Set<TextureId>()
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.columns; c++) {
      const wall = wallAt(grid, c, r)
      if (wall !== null && isSolid(grid, c, r)) found.add(wall)
    }
  }
  return found
}

for (const id of LEVEL_IDS) {
  const def = LEVELS[id]

  test(`${id}: compiles with a solid outer ring`, () => {
    assert.equal(def.id, id)
    const { grid, doors } = compileLevelWithDoors(def)
    assert.equal(grid.solid.length, grid.columns * grid.rows)
    assert.ok(doors.length > 0, "has doors")
    for (let c = 0; c < grid.columns; c++) {
      assert.ok(isSolid(grid, c, 0) && isSolid(grid, c, grid.rows - 1), `column ${c} edge`)
    }
    for (let r = 0; r < grid.rows; r++) {
      assert.ok(isSolid(grid, 0, r) && isSolid(grid, grid.columns - 1, r), `row ${r} edge`)
    }
    for (const texture of [...grid.wall, ...grid.floor, ...grid.ceiling]) {
      assert.ok(texture < TEXTURE_IDS.length)
    }
  })

  test(`${id}: spawn, markers, entities, props and triggers sit on reachable walkable cells`, () => {
    const { grid, doors } = compileLevelWithDoors(def)
    const doorSet = new Set(doors)
    const open = (c: number, r: number): boolean => !isSolid(grid, c, r) || doorSet.has(r * grid.columns + c)
    const fromSpawn = reachable(grid, def.spawn.cell, open)
    for (const { label, cell } of cellsOf(def)) {
      const [c, r] = cell
      assert.ok(c >= 0 && r >= 0 && c < grid.columns && r < grid.rows, `${label} in bounds`)
      assert.ok(!isSolid(grid, c, r), `${label} walkable`)
      assert.ok(fromSpawn.has(r * grid.columns + c), `${label} reachable`)
    }
  })

  test(`${id}: defines every required marker`, () => {
    for (const name of REQUIRED_MARKERS) assert.ok(def.markers[name] !== undefined, name)
    assert.equal(def.markers["behind-player"], undefined)
  })

  test(`${id}: carriage has benches, windows, doors and a cab`, () => {
    const found = walls(def)
    for (const texture of ["tram-bench", "tram-window", "tram-door", "tram-cab"] as const) {
      assert.ok(found.has(texture), texture)
    }
    assert.ok(def.entities.some((e) => e.id === "conductor"), "conductor")
    assert.ok(def.entities.some((e) => e.id === "woman" && !e.visible), "hidden woman")
  })
}

test("stop levels have an outdoor platform, an owner aboard and an item outside", () => {
  const owners = { hachiman: ["tanabe", "watch"], koen: ["mio", "phone"], minato: ["sora", "boot"] } as const
  for (const [id, [owner, item]] of Object.entries(owners)) {
    const def = LEVELS[id as keyof typeof owners]
    const { grid } = compileLevelWithDoors(def)
    const sky = TEXTURE_IDS.indexOf("sky")
    const ownerSpawn = def.entities.find((e) => e.id === owner)
    const itemSpawn = def.entities.find((e) => e.id === item)
    assert.ok(ownerSpawn !== undefined && itemSpawn !== undefined)
    const at = (cell: Cell): number => cell[1] * grid.columns + cell[0]
    assert.notEqual(grid.ceiling[at(ownerSpawn.cell)], sky, `${owner} under the tram roof`)
    assert.equal(grid.ceiling[at(itemSpawn.cell)], sky, `${item} outdoors`)
    assert.ok(def.triggers.some((t) => t.id === "platform"))
    assert.ok(def.triggers.some((t) => t.id === "aboard"))
  }
  assert.ok(walls(LEVELS.hachiman).has("torii"))
  assert.ok(walls(LEVELS.koen).has("vending"))
  assert.ok(walls(LEVELS.minato).has("container-red"))
  assert.ok(walls(LEVELS.prologue).has("konbini"))
  assert.ok(LEVELS.prologue.triggers.some((t) => t.id === "board"))
  const gaze = LEVELS.koen.triggers.find((t) => t.id === "window-gaze")
  assert.equal(gaze?.facing, "tram-window")
  assert.equal(gaze?.dwellSeconds, 3)
})

test("kurokawa is a long train with the brake in the cab", () => {
  const def = LEVELS.kurokawa
  assert.ok(def.map.length >= 40)
  assert.ok(compileLevelWithDoors(def).doors.length >= 3, "gangway doors between cars")
  const brake = def.entities.find((e) => e.id === "brake")
  const cab = def.triggers.find((t) => t.id === "cab")
  assert.ok(brake !== undefined && cab !== undefined)
  assert.ok(brake.cell[1] >= cab.from[1] && brake.cell[1] <= cab.to[1])
  assert.ok(def.triggers.some((t) => t.id === "chase-start"))
})
