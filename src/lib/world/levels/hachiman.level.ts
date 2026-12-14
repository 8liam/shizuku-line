import type { LevelDef } from "../../contracts.ts"
import { LEGEND } from "./legend.ts"
import { MARKERS } from "./markers.ts"
import { AISLE, besideTram, carriage, tramProps } from "./tram.ts"

const LENGTH = 16
const DOOR_ROWS = [5, 12] as const

/** Hachiman-mae: a flooded shrine, a red torii standing in black water. */
const OUTSIDE = [
  "FFFFFFFFFF",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~T~~T~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~~~SS~F",
  ",,~~~~SS~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  ",,~~~~~~~F",
  "FFFFFFFFFF",
]

export const HACHIMAN_LEVEL: LevelDef = {
  id: "hachiman",
  name: "Hachiman-mae",
  nameJp: "八幡前",
  map: besideTram(carriage(LENGTH, DOOR_ROWS), OUTSIDE),
  legend: LEGEND,
  spawn: { cell: [AISLE.centre, 12], yaw: 0 },
  markers: {
    [MARKERS.conductorPost]: [AISLE.right, 2],
    [MARKERS.platformFar]: [13, 16],
    [MARKERS.aisleFar]: [AISLE.centre, 2],
    [MARKERS.aisleNear]: [AISLE.centre, LENGTH],
    [MARKERS.ownerExit]: [7, 12],
    [MARKERS.cab]: [AISLE.centre, 1],
    torii: [10, 4],
  },
  entities: [
    { id: "conductor", cell: [AISLE.right, 2], sprite: "conductor", visible: true },
    { id: "tanabe", cell: [AISLE.left, 8], sprite: "tanabe", visible: true },
    { id: "watch", cell: [10, 3], sprite: "watch", visible: true },
    { id: "woman", cell: [13, 16], sprite: "woman", visible: false },
  ],
  props: [...tramProps(1, LENGTH), { sprite: "lamp", cell: [6, 3], lift: 0 }, { sprite: "lamp", cell: [6, 14], lift: 0 }],
  triggers: [
    { id: "platform", from: [5, 1], to: [13, 16], once: false },
    { id: "aboard", from: [AISLE.left, 1], to: [AISLE.right, LENGTH], once: false },
  ],
  ambience: { fog: 0x0a1216, fogFar: 640, light: 0.8 },
}
