import type { LevelDef } from "../../contracts.ts"
import { LEGEND } from "./legend.ts"
import { MARKERS } from "./markers.ts"
import { AISLE, besideTram, carriage, tramProps } from "./tram.ts"

const LENGTH = 16
const DOOR_ROWS = [5, 12] as const
/** A bay of windows on the left wall where the window-gaze trigger waits. */
const GAZE_ROWS = { from: 6, to: 9 } as const

/** Kōen-dōri: a park with rusted swings and a dead vending machine. */
const OUTSIDE = [
  "FFFFFFFFFFF",
  ",,gggggggVF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggFFFgF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  ",,ggggggggF",
  "FFFFFFFFFFF",
]

const MAP = besideTram(carriage(LENGTH, DOOR_ROWS), OUTSIDE).map((line, row) =>
  row >= GAZE_ROWS.from && row <= GAZE_ROWS.to ? `W${line.slice(1)}` : line,
)

export const KOEN_LEVEL: LevelDef = {
  id: "koen",
  name: "Kōen-dōri",
  nameJp: "公園通り",
  map: MAP,
  legend: LEGEND,
  spawn: { cell: [AISLE.centre, 12], yaw: 0 },
  markers: {
    [MARKERS.conductorPost]: [AISLE.right, 2],
    [MARKERS.platformFar]: [14, 16],
    [MARKERS.aisleFar]: [AISLE.centre, 2],
    [MARKERS.aisleNear]: [AISLE.centre, LENGTH],
    [MARKERS.ownerExit]: [7, 5],
    [MARKERS.cab]: [AISLE.centre, 1],
    swings: [11, 6],
  },
  entities: [
    { id: "conductor", cell: [AISLE.right, 2], sprite: "conductor", visible: true },
    { id: "mio", cell: [AISLE.left, 10], sprite: "mio", visible: true },
    { id: "phone", cell: [13, 14], sprite: "phone", visible: true },
    { id: "woman", cell: [14, 16], sprite: "woman", visible: false },
  ],
  props: [
    ...tramProps(1, LENGTH),
    { sprite: "swing", cell: [10, 6] },
    { sprite: "swing", cell: [11, 6] },
    { sprite: "swing", cell: [12, 6] },
    { sprite: "lamp", cell: [6, 9], lift: 0 },
  ],
  triggers: [
    { id: "platform", from: [5, 1], to: [14, 16], once: false },
    { id: "aboard", from: [AISLE.left, 1], to: [AISLE.right, LENGTH], once: false },
    { id: "window-gaze", from: [AISLE.left, GAZE_ROWS.from], to: [AISLE.left, GAZE_ROWS.to], dwellSeconds: 3, facing: "tram-window" },
  ],
  ambience: { fog: 0x0c1110, fogFar: 576, light: 0.65 },
}
