import type { ItemId } from "../../lib/contracts.ts"

export const HUD_TEXT = {
  ticket: "TICKET",
  stamped: "◉",
  empty: "○",
  holding: "Holding:",
  objective: "▸ ",
  interactKey: "[F] ",
  unit: "u/s",
  cardTitle: " NOTICE ",
  meterOn: "█",
  meterOff: "░",
} as const

export const ITEM_LABELS = {
  watch: "Pocket watch",
  phone: "Pink flip phone",
  boot: "Red rubber boot",
} as const satisfies Readonly<Record<ItemId, string>>

export const HUD_LOOK = {
  maxStamps: 4,
  /** Rows above the bottom edge where the prompt sits. */
  promptLift: 4,
  /** Speed where the meter is full, and where it turns orange (the clamp). */
  meterMax: 400,
  meterHot: 250,
  meterWidth: 12,
  cardWidth: 44,
  cardBg: 0x3a3d44,
  cardFg: 0xd8d8d8,
} as const
