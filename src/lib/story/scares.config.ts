import type { ScareId, SpriteId } from "../contracts.ts"

export const COLOR = {
  red: 0xaa0000,
  deepRed: 0x660000,
  white: 0xe8f0ff,
  sickGreen: 0x9fb8a0,
  black: 0x000000,
} as const

/** The polite coward-mode card, as the design bible words it. */
export const COWARD_CARD = "A jumpscare happened here. Please imagine it."

/** Per-scare cards. Most get a variant; the worst one gets the plain card. */
export const COWARD_CARDS = {
  "blackout-woman": "A wet woman appeared very close to your face here. Please imagine it.",
  "window-face": "A face hit the window here. Please imagine it, then wipe the glass.",
  "phone-call": "A phone call happened here. It was not good news. Please imagine it.",
  "conductor-face": "The conductor turned around here. There was no face. Please imagine that.",
  caught: COWARD_CARD,
  "final-chase": "She screamed here. Please imagine it, quietly.",
} as const satisfies Record<ScareId, string>

/** Coward mode keeps flashes but softens them, and drops shake. */
export const COWARD = {
  flashScale: 0.4,
  glitchScale: 0.3,
} as const

/** A face that slams in: grows from `from` to `to` over `grow` seconds, holds, then cuts. */
export interface FaceBeat {
  readonly face: SpriteId
  readonly start: number
  readonly grow: number
  readonly end: number
  readonly from: number
  readonly to: number
}

export const BLACKOUT_WOMAN = {
  seconds: 2.4,
  /** Lights fully off for this long. */
  dark: 1.2,
  /** Then they come back at this level and the face hits. */
  returnLight: 1,
  face: { face: "face-woman", start: 1.2, grow: 0.08, end: 1.6, from: 0.6, to: 1 },
  flash: COLOR.red,
  flashAlpha: 0.7,
  shake: 7,
  glitch: 0.35,
  bellAt: [1.2],
} as const

export const WINDOW_FACE = {
  seconds: 1.6,
  face: { face: "face-window", start: 0, grow: 0.12, end: 0.9, from: 0.25, to: 0.8 },
  flash: COLOR.white,
  flashAlpha: 0.5,
  flashFor: 0.12,
  shake: 4,
  glitch: 0.15,
  bellAt: [0],
} as const

export const PHONE_CALL = {
  seconds: 2.8,
  /** Static on the line before the face. */
  staticFor: 1.8,
  staticGlitch: 0.55,
  face: { face: "face-phone", start: 1.8, grow: 0.06, end: 2.5, from: 0.7, to: 1 },
  flash: COLOR.sickGreen,
  flashAlpha: 0.4,
  shake: 6,
  glitch: 0.5,
  bellAt: [1.8],
} as const

export const CONDUCTOR_FACE = {
  seconds: 4.2,
  /** Lights dim and hold: a long stare, not a lunge. */
  light: 0.5,
  face: { face: "face-conductor", start: 0.3, grow: 3.4, end: 4, from: 0.15, to: 0.9 },
  glitch: 0.06,
  bellAt: [],
} as const

export const CAUGHT = {
  seconds: 2,
  face: { face: "face-caught", start: 0, grow: 0.05, end: 1.7, from: 0.9, to: 1 },
  flash: COLOR.deepRed,
  flashAlpha: 0.8,
  shake: 10,
  /** Glitch starts heavy and settles. */
  glitchFrom: 1,
  glitchTo: 0.5,
  /** Black for the last moment, before the game-over card. */
  blackFrom: 1.7,
  bellAt: [0, 0.15],
} as const

export const FINAL_CHASE = {
  seconds: 2.5,
  /** Every light goes red: a red wash at this strength. */
  flash: COLOR.red,
  flashAlpha: 0.45,
  light: 0.35,
  shake: 3,
  glitch: 0.2,
  /** The scream peaks here. */
  peakAt: 0.4,
  bellAt: [0.4],
} as const
