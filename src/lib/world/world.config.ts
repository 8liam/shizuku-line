import type { LevelId, TextureId } from "../contracts.ts"

/** Tunables for the world simulation. Distances are Source units, times are seconds. */
export const SESSION = {
  /** Spawn height above the floor slab, so the hull never starts flush with it. */
  spawnLift: 1,
  /** The stalker catches the player within this horizontal distance. */
  catchDistance: 40,
  /** "behind-player" aims this many cells behind the player. */
  behindCells: 2,
  /** How far around the aim point "behind-player" searches for a walkable cell, in cells. */
  behindSearchCells: 3,
  /** Lurk mode only moves while the lights are below this. */
  lurkLightThreshold: 0.2,
  /** Seconds the stalker stalls on a closed door cell before passing it. */
  stalkerDoorDelay: 1.2,
  /** Facing triggers look this far along the view for a matching wall. */
  facingReach: 96,
  /** Step of the facing ray march, units. */
  facingStep: 2,
  /** Step of the line of sight check for focus, units. */
  sightStep: 8,
  /** The view must meet the wall within this many degrees of square on. */
  facingConeDeg: 30,
} as const

/** Light flicker noise. */
export const FLICKER = {
  /** Noise samples per second. */
  rate: 9,
  /** How deep an ordinary flicker dips, 0..1 of the light. */
  depth: 0.45,
  /** Noise value above which a sample becomes a near blackout. */
  blackoutAbove: 0.93,
  /** Light kept during a near blackout. */
  blackoutLevel: 0.05,
  /** Constants of the sine hash behind the noise. */
  hashScale: 12.9898,
  hashGain: 43758.5453,
} as const

/** Camera sway while the tram moves. */
export const SWAY = {
  /** Side to side eye offset, units. */
  sideUnits: 1.6,
  sideHz: 0.55,
  /** Vertical bob, units. */
  bobUnits: 0.8,
  bobHz: 1.3,
  /** Yaw wobble, degrees. */
  yawDeg: 0.5,
} as const

/** Levels whose door tiles are automatic gangway doors: they open near the player and shut behind. */
export const AUTO_DOOR_LEVELS: readonly LevelId[] = ["kurokawa"]

/** Gangway doors open while the player is within this distance of the door cell's centre. */
export const AUTO_DOOR_RANGE = 96

/** Texture fallbacks when a legend entry leaves one out. */
export const TILE_DEFAULTS = {
  wall: "concrete",
  floor: "concrete-floor",
  ceiling: "sky",
} as const satisfies Record<string, TextureId>
