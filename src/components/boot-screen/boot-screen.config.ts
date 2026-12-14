/** The fake console boot. Never the real console's name, maker or logo. */
export const BOOT_CARDS = [
  { id: "black", ms: 900 },
  { id: "towers", ms: 3600 },
  { id: "wordmark", ms: 2600 },
  { id: "memory", ms: 2400 },
  { id: "publisher", ms: 1900 },
] as const

export const BOOT_TEXT = {
  wordmark: "PRAYSTATION 2",
  maker: "Shoddy Computer Entertainment",
  trademark: "\"PRAYSTATION\" is a trademark of nobody, legally speaking.",
  memoryTitle: "MEMORY CARD",
  memoryBody: "Memory card (8MB) in MEMORY CARD slot 1 is damp. Continue anyway?",
  memoryOptions: ["Yes", "Yes"],
  publisher: "AMAGIRI SOFT",
  presents: "presents",
  skip: "any key: next   enter: skip",
  optionOpen: "[ ",
  optionClose: " ]",
  optionPad: "  ",
  optionGap: "     ",
  bell: "\x07",
} as const

/** Tower field. Units are made up; it only has to look expensive. */
export const TOWERS = {
  layers: 14,
  layerStep: 0.85,
  nearest: 0.35,
  /** Camera forward and sideways speed, units per second. */
  dolly: 0.35,
  pan: 0.12,
  eyeHeight: 1.5,
  lens: 1.5,
  /** Chance a cell has a tower. */
  density: 0.42,
  maxHeight: 4.2,
  /** Seconds a tower takes to rise, and how late the last one starts. */
  rise: 2.2,
  riseSpread: 1.6,
  width: 0.62,
  alpha: 0.32,
  edgeAlpha: 0.75,
  edge: 0.06,
  fog: 0.17,
  voidTop: 0x02040e,
  voidLow: 0x0b2a7a,
  cube: 0x7fb4ff,
  cubeEdge: 0xdff0ff,
  /** Wordmark card dims the towers to this share. */
  wordmarkDim: 0.22,
  wordmarkFadeMs: 1400,
  /** Towers fade in over this long, and the wordmark starts this late into its card. */
  fadeInMs: 800,
  wordmarkDelayMs: 200,
  wordmarkColour: 0xe9f1ff,
  wordmarkShine: 0x8fb8ff,
  maxScale: 2,
} as const

export const MEMORY_STYLE = {
  bg: 0x0a1540,
  box: 0x1a2c6e,
  boxWidth: 56,
  boxRows: 9,
} as const

export const PUBLISHER_FADE_MS = 700
