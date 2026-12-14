export const PAUSE_TEXT = {
  title: "PAUSED",
  subtitle: "The tram waits. It is good at waiting.",
  hint: "esc or p: resume",
} as const

export const PAUSE_ITEMS = [
  { id: "resume", label: "Resume" },
  { id: "settings", label: "Settings" },
  { id: "quit", label: "Quit to title" },
] as const

export const PAUSE_LOOK = {
  /** Dim overlay: dark tint with faint rain, as if the game were frozen behind glass. */
  tint: 0x04060c,
  glass: 0x101a2c,
  rainColumns: 0.18,
  rainAmount: 0.18,
  panelWidth: 46,
  panelRows: 9,
} as const
