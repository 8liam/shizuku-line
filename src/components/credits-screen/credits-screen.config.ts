import type { CreditLine } from "./credits-screen.types.ts"

export const CREDITS: readonly CreditLine[] = [
  { text: "SHIZUKU LINE", style: "title" },
  { text: "雫線", style: "heading" },
  { text: "", style: "gap" },
  { text: "An AMAGIRI SOFT production", style: "note" },
  { text: "", style: "gap" },
  { text: "Built for the terminal with", style: "heading" },
  { text: "tui", style: "name" },
  { text: "@unsurf/cs-movement", style: "name" },
  { text: "", style: "gap" },
  { text: "Riding tonight", style: "heading" },
  { text: "The Conductor", style: "name" },
  { text: "Tanabe Genzō", style: "name" },
  { text: "Kanzaki Mio", style: "name" },
  { text: "Sora", style: "name" },
  { text: "Shizuku Kaede, driver of tram No. 7", style: "name" },
  { text: "", style: "gap" },
  { text: "Boot sequence", style: "heading" },
  { text: "Shoddy Computer Entertainment (not consulted)", style: "name" },
  { text: "", style: "gap" },
  { text: "Movement consultant", style: "heading" },
  { text: "Whoever bunny-hopped down the aisle", style: "name" },
  { text: "", style: "gap" },
  { text: "No trams were harmed in the making of this game.", style: "note" },
  { text: "The memory card is still damp.", style: "note" },
  { text: "", style: "gap" },
  { text: "Thank you for riding the Shizuku Line.", style: "heading" },
]

export const CREDITS_LOOK = {
  /** Rows scrolled per second. */
  speed: 2.2,
  /** Blank rows after the last line before it starts again. */
  tail: 6,
  hint: "esc: title",
  rainColumns: 0.22,
  rainAmount: 0.25,
} as const
