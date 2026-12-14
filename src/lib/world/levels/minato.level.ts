import type { LevelDef } from "../../contracts.ts"
import { LEGEND } from "./legend.ts"
import { MARKERS } from "./markers.ts"
import { AISLE, besideTram, carriage, tramProps } from "./tram.ts"

const LENGTH = 16
const DOOR_ROWS = [5, 12] as const

/** Minato: the docks, a maze of shipping containers in the fog. */
const OUTSIDE = [
  "CCCCCCCCCCCC",
  ",,gggggggggC",
  ",,gRRRgUUUgC",
  ",,gRRRgUUUgC",
  ",,gggggggggC",
  ",,gUUgRRRRgC",
  ",,gUUgggggRC",
  ",,gggggUUgRC",
  ",,gRRRgUUggC",
  ",,gggggggggC",
  ",,gUUUUgRRgC",
  ",,gggggRggUC",
  ",,gRRggRgUUC",
  ",,gggggggggC",
  ",,gUUUgRRRgC",
  ",,gggggggggC",
  ",,gggggggggC",
  "CCCCCCCCCCCC",
]

export const MINATO_LEVEL: LevelDef = {
  id: "minato",
  name: "Minato",
  nameJp: "港",
  map: besideTram(carriage(LENGTH, DOOR_ROWS), OUTSIDE),
  legend: LEGEND,
  spawn: { cell: [AISLE.centre, 12], yaw: 0 },
  markers: {
    [MARKERS.conductorPost]: [AISLE.right, 2],
    [MARKERS.platformFar]: [15, 16],
    [MARKERS.aisleFar]: [AISLE.centre, 2],
    [MARKERS.aisleNear]: [AISLE.centre, LENGTH],
    [MARKERS.ownerExit]: [6, 12],
    [MARKERS.cab]: [AISLE.centre, 1],
  },
  entities: [
    { id: "conductor", cell: [AISLE.right, 2], sprite: "conductor", visible: true },
    { id: "sora", cell: [AISLE.left, 9], sprite: "sora", visible: true },
    { id: "boot", cell: [11, 3], sprite: "boot", visible: true },
    { id: "woman", cell: [15, 16], sprite: "woman", visible: false },
  ],
  props: [...tramProps(1, LENGTH), { sprite: "lamp", cell: [6, 8], lift: 0 }],
  triggers: [
    { id: "platform", from: [5, 1], to: [15, 16], once: false },
    { id: "aboard", from: [AISLE.left, 1], to: [AISLE.right, LENGTH], once: false },
  ],
  ambience: { fog: 0x10141a, fogFar: 448, light: 0.55 },
}
