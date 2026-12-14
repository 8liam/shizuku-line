import type { TileDef } from "../../contracts.ts"

const TRAM_INSIDE = { floor: "wood-floor", ceiling: "tram-ceiling" } as const

/** Map characters shared by every level. */
export const LEGEND = {
  // tram
  "#": { solid: true, wall: "tram-wall" },
  K: { solid: true, wall: "tram-cab" },
  B: { solid: true, wall: "tram-bench" },
  W: { solid: true, wall: "tram-window" },
  D: { solid: true, wall: "tram-door", door: true, ...TRAM_INSIDE },
  ".": { solid: false, ...TRAM_INSIDE },
  // outdoors
  ",": { solid: false, floor: "concrete-floor", ceiling: "sky" },
  g: { solid: false, floor: "gravel", ceiling: "sky" },
  "~": { solid: false, floor: "water", ceiling: "sky" },
  t: { solid: false, floor: "tile-floor", ceiling: "sky" },
  E: { solid: true, wall: "platform-edge" },
  F: { solid: true, wall: "fence" },
  C: { solid: true, wall: "concrete" },
  T: { solid: true, wall: "torii" },
  S: { solid: true, wall: "shrine-wood" },
  V: { solid: true, wall: "vending" },
  R: { solid: true, wall: "container-red" },
  U: { solid: true, wall: "container-blue" },
  b: { solid: true, wall: "brick" },
  k: { solid: true, wall: "konbini" },
  x: { solid: true, wall: "void" },
} as const satisfies Record<string, TileDef>
