/** Shared look for every shell screen: palette, block font, timings. */

/** Colours as 0xrrggbb. Deep blue-black, sodium orange, tram green. */
export const PALETTE = {
  void: 0x05070d,
  night: 0x070a12,
  panel: 0x0d1320,
  panelHi: 0x16213a,
  border: 0x2a3a58,
  text: 0xc9d1dc,
  muted: 0x5c6a80,
  cream: 0xe8dcc0,
  sodium: 0xff9a2e,
  sodiumDim: 0x7a4a18,
  tram: 0x3fae7a,
  tramDim: 0x1d5a3e,
  red: 0xd23a3a,
  rain: 0x6f86a8,
  dawn: 0xf2b27a,
} as const

export type PaletteColour = keyof typeof PALETTE

/** A gap between two drawn frames longer than this means the screen was left and entered again. */
export const ENTRY_GAP_MS = 250

/** Width and height of one block-font glyph, in pixels. */
export const GLYPH = { width: 5, height: 5, gap: 1 } as const

/** A 5x5 pixel font with only the letters the shell draws big. "#" is lit. */
export const BLOCK_FONT: Readonly<Record<string, readonly string[]>> = {
  " ": [".....", ".....", ".....", ".....", "....."],
  "2": [".###.", "#...#", "..##.", ".#...", "#####"],
  A: [".###.", "#...#", "#####", "#...#", "#...#"],
  E: ["#####", "#....", "####.", "#....", "#####"],
  H: ["#...#", "#...#", "#####", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "#####"],
  K: ["#...#", "#..#.", "###..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#####"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "####.", "#....", "#...."],
  R: ["####.", "#...#", "####.", "#..#.", "#...#"],
  S: [".####", "#....", ".###.", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", ".###."],
  Y: ["#...#", ".#.#.", "..#..", "..#..", "..#.."],
  Z: ["#####", "...#.", "..#..", ".#...", "#####"],
}

/** Key events that are not a player pressing something: never skip or start on these. */
export const NON_ACTION_KEYS = ["focus", "blur", "reply", "mouse", "paste", "shift", "ctrl", "alt"] as const

export const MENU = {
  cursor: "▸ ",
  blank: "  ",
} as const

/** Rain streaks shared by every backdrop. Shares of the picture's height. */
export const RAIN = {
  speed: 1.6,
  length: 0.06,
  colour: 0x8aa3c8,
} as const
