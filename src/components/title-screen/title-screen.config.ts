export const TITLE_TEXT = {
  title: "SHIZUKU LINE",
  jp: "雫線",
  tagline: "The last tram runs in the rain.",
  press: "PRESS START",
  hint: "arrows: choose   enter: confirm",
  footer: "AMAGIRI SOFT 2003",
} as const

export const TITLE_ITEMS = [
  { id: "continue", label: "Continue" },
  { id: "new", label: "New game" },
  { id: "settings", label: "Settings" },
  { id: "credits", label: "Credits" },
  { id: "quit", label: "Quit" },
] as const

export const TITLE_LOOK = {
  blinkMs: 520,
  maxScale: 2,
  /** Logo top, as a share of the picture's height. */
  logoTop: 0.1,
  skyTop: 0x03050b,
  skyLow: 0x0a1222,
  ground: 0x05070c,
  /** Horizon, as a share of height. Below it is wet road. */
  horizon: 0.74,
  /** The stop sign: centre x as a share of width, top and bottom as shares of height. */
  sign: { x: 0.84, top: 0.36, bottom: 0.48, halfWidth: 0.07, pole: 0.006 },
  signFace: 0xffb35a,
  signGlow: 0xff9a2e,
  glowReach: 0.35,
  flickerHz: 7,
  rainColumns: 0.35,
  logoTop1: 0xf3ead2,
  logoTop2: 0xff9a2e,
  /** Distant tram windows on the horizon line. */
  windows: 0x3fae7a,
} as const
