import type { LevelDef } from "../../contracts.ts"
import { LEGEND } from "./legend.ts"
import { MARKERS } from "./markers.ts"
import { AISLE, longTrain, tramProps } from "./tram.ts"

const CARS = 4
const CAR_LENGTH = 11
const CAB_ROWS = 3

/** Kurokawa underpass: the end of the line. Four cars coupled, the cab and brake at the far end. */
const MAP = longTrain(CARS, CAR_LENGTH, CAB_ROWS)
const LAST_ROW = MAP.length - 2
const GANGWAY_ROWS = new Set(MAP.flatMap((line, row) => (line.includes("D") ? [row] : [])))

export const KUROKAWA_LEVEL: LevelDef = {
  id: "kurokawa",
  name: "Kurokawa",
  nameJp: "黒川",
  map: MAP,
  legend: LEGEND,
  spawn: { cell: [AISLE.centre, LAST_ROW - 1], yaw: 0 },
  markers: {
    [MARKERS.conductorPost]: [AISLE.right, LAST_ROW - 3],
    [MARKERS.platformFar]: [AISLE.centre, CAB_ROWS + 2],
    [MARKERS.aisleFar]: [AISLE.centre, CAB_ROWS + 2],
    [MARKERS.aisleNear]: [AISLE.centre, LAST_ROW],
    [MARKERS.ownerExit]: [AISLE.left, LAST_ROW],
    [MARKERS.cab]: [AISLE.centre, 2],
  },
  entities: [
    { id: "conductor", cell: [AISLE.right, LAST_ROW - 3], sprite: "conductor", visible: true },
    { id: "brake", cell: [AISLE.centre, 1], sprite: "brake", visible: true },
    { id: "woman", cell: [AISLE.centre, LAST_ROW], sprite: "woman", visible: false },
  ],
  props: tramProps(CAB_ROWS + 2, LAST_ROW).filter((prop) => !GANGWAY_ROWS.has(prop.cell[1])),
  triggers: [
    { id: "chase-start", from: [AISLE.left, LAST_ROW - 8], to: [AISLE.right, LAST_ROW - 6] },
    { id: "cab", from: [AISLE.left, 1], to: [AISLE.right, CAB_ROWS] },
  ],
  ambience: { fog: 0x080606, fogFar: 512, light: 0.5 },
}
