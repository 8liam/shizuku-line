import type { LevelDef } from "../../contracts.ts"
import { LEGEND } from "./legend.ts"
import { MARKERS } from "./markers.ts"
import { AISLE, besideTram, carriage, tramProps } from "./tram.ts"

const LENGTH = 14
const DOOR_ROWS = [4, 10] as const

/** Amagiri 3-chome: a street tram stop beside a konbini at 23:47. */
const OUTSIDE = [
  "bbbbbbbbbbbb",
  ",,gggggggggb",
  ",,gggggggggb",
  ",,ggggkkkkkb",
  ",,ggggkkkkkb",
  ",,ggggkkkkkb",
  ",,ggggkkkkkb",
  ",,ggggkkkkkb",
  ",,ggggkkkkkb",
  ",,gggggggggb",
  ",,gggggggggb",
  ",,gggggggggb",
  ",,gggggggggb",
  ",,gggggggggb",
  ",,gggggggggb",
  "bbbbbbbbbbbb",
]

export const PROLOGUE_LEVEL: LevelDef = {
  id: "prologue",
  name: "Amagiri 3-chome",
  nameJp: "雨霧三丁目",
  map: besideTram(carriage(LENGTH, DOOR_ROWS), OUTSIDE),
  legend: LEGEND,
  spawn: { cell: [8, 10], yaw: 90 },
  markers: {
    [MARKERS.conductorPost]: [AISLE.right, 2],
    [MARKERS.platformFar]: [14, 13],
    [MARKERS.aisleFar]: [AISLE.centre, 2],
    [MARKERS.aisleNear]: [AISLE.centre, LENGTH],
    [MARKERS.ownerExit]: [6, 10],
    [MARKERS.cab]: [AISLE.centre, 1],
    konbini: [10, 10],
  },
  entities: [
    { id: "conductor", cell: [AISLE.right, 9], sprite: "conductor", visible: true },
    { id: "woman", cell: [14, 13], sprite: "woman", visible: false },
  ],
  props: [...tramProps(1, LENGTH), { sprite: "lamp", cell: [6, 7], lift: 0 }],
  triggers: [{ id: "board", from: [AISLE.left, 1], to: [AISLE.right, LENGTH] }],
  ambience: { fog: 0x101418, fogFar: 704, light: 0.9 },
}
