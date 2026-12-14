export const GAME_OVER_TEXT = {
  line: "You will ride the Shizuku Line forever.",
  jp: "ずっと、一緒に。",
  hint: "arrows: choose   enter: confirm",
} as const

export const GAME_OVER_ITEMS = [
  { id: "retry", label: "Retry" },
  { id: "quit", label: "Quit to title" },
] as const

export const GAME_OVER_LOOK = {
  dark: 0x050102,
  blood: 0x3a070b,
  /** Vertical drips: share of columns, speed in heights per second. */
  dripColumns: 0.12,
  dripSpeed: 0.08,
  noise: 0.06,
  /** Film grain changes this many times a second. */
  grainHz: 24,
  /** The menu waits this long, so a held key does not skip the card. */
  menuDelayMs: 900,
} as const
