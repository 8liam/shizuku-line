/** Global constants shared by every module. Units are Source units (1 unit = 1 inch), Y up. */
export const GAME = {
  title: "SHIZUKU LINE",
  titleJp: "雫線",
  packageName: "shizuku-line",
  /** Frames drawn per second by tui. */
  fps: 30,
  /** Fixed simulation step for cs-movement, in seconds. */
  tickSeconds: 1 / 64,
  /** Most fixed steps run per drawn frame, so a stall never spirals. */
  maxTicksPerFrame: 8,
} as const

export const WORLD = {
  /** Size of one map cell. Fits the 32u player hull with room to spare. */
  cellSize: 64,
  /** Height of a full wall. */
  wallHeight: 128,
  /** Thickness of the floor and ceiling brushes. */
  slabThickness: 16,
  /** How far an interaction reaches from the eye, horizontally. */
  interactRange: 96,
  /** Half-angle in degrees of the interaction cone in front of the player. */
  interactConeDeg: 30,
} as const

export const INPUT = {
  /** Degrees per second turned while a turn key is held, at turn speed 1. */
  turnDegPerSec: 150,
  /** Degrees per second pitched while a look key is held, at look sensitivity 1. */
  pitchDegPerSec: 90,
  /** Pitch is clamped to this many degrees up or down. */
  maxPitchDeg: 60,
} as const

export const CONFIG_PATH = {
  dir: ".config/shizuku-line",
  settings: "settings.json",
  save: "save.json",
} as const
