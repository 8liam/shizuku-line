import type { PropSpawn } from "../../contracts.ts"
import { TRAM } from "./tram.config.ts"

/** Interior columns of every carriage. Column 0 and column 4 are the side walls. */
export const AISLE = { left: 1, centre: 2, right: 3, wallLeft: 0, wallRight: 4 } as const

function sideWall(row: number): string {
  return row % 2 === 0 ? "W" : "B"
}

/**
 * A single carriage, five cells wide: cab wall at row 0, interior rows 1..length, rear wall after.
 * Door rows put a side door in the right wall (column 4), which opens onto a platform.
 */
export function carriage(length: number, doorRows: readonly number[]): string[] {
  const rows = ["#KKK#"]
  for (let row = 1; row <= length; row++) {
    const right = doorRows.includes(row) ? "D" : sideWall(row + 1)
    rows.push(`${sideWall(row)}...${right}`)
  }
  rows.push("#####")
  return rows
}

/**
 * The endless Kurokawa train: a cab at the front (rows 1..cabRows behind a tram-cab wall), then
 * `cars` coupled cars of `carLength` rows with a gangway door row between each pair.
 */
export function longTrain(cars: number, carLength: number, cabRows: number): string[] {
  const rows = ["#KKK#"]
  for (let row = 0; row < cabRows; row++) rows.push("K...K")
  rows.push("KK.KK")
  for (let car = 0; car < cars; car++) {
    if (car > 0) rows.push("##D##")
    for (let row = 0; row < carLength; row++) {
      const r = rows.length
      rows.push(`${sideWall(r)}...${sideWall(r + 1)}`)
    }
  }
  rows.push("#####")
  return rows
}

/** Joins a carriage (left) and an outdoor area (right) row by row. Lengths must match. */
export function besideTram(tram: readonly string[], outside: readonly string[]): string[] {
  if (tram.length !== outside.length) {
    throw new Error(`tram has ${tram.length} rows but the outside has ${outside.length}`)
  }
  return tram.map((row, index) => row + (outside[index] ?? ""))
}

/** Straps along both sides of the aisle and a lamp every few rows, from row `from` to `to`. */
export function tramProps(from: number, to: number): PropSpawn[] {
  const props: PropSpawn[] = []
  for (let row = from; row <= to; row++) {
    if (row % TRAM.strapEvery === 0) {
      props.push({ sprite: "strap", cell: [AISLE.left, row], lift: TRAM.strapLift })
      props.push({ sprite: "strap", cell: [AISLE.right, row], lift: TRAM.strapLift })
    }
    if (row % TRAM.lampEvery === 0) {
      props.push({ sprite: "lamp", cell: [AISLE.centre, row], lift: TRAM.lampLift })
    }
  }
  return props
}
