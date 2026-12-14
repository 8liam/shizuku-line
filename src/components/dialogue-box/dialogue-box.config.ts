import type { Border, StyleInput } from "tui"
import type { DialogueLine } from "../../lib/contracts.ts"

export type LineStyle = NonNullable<DialogueLine["style"]>

export interface BoxLook {
  readonly border: Border
  readonly frame: StyleInput
  readonly fill: StyleInput
  readonly name: StyleInput
  readonly text: StyleInput
  readonly jp: StyleInput
  /** Centre each line, like a station LED board. */
  readonly centred: boolean
}

const PAPER = "#0b0d12"
const LED_BG = "#120800"
const LED = "#ffae1a"

export const LOOKS = {
  speech: {
    border: "rounded",
    frame: { fg: "#8a93a6", bg: PAPER },
    fill: { bg: PAPER },
    name: { fg: "#f2e6c9", bg: PAPER, bold: true },
    text: { fg: "#e6e6e6", bg: PAPER },
    jp: { fg: "#6f7686", bg: PAPER },
    centred: false,
  },
  announcement: {
    border: "double",
    frame: { fg: LED, bg: LED_BG },
    fill: { bg: LED_BG },
    name: { fg: LED_BG, bg: LED, bold: true },
    text: { fg: LED, bg: LED_BG, bold: true },
    jp: { fg: "#a8701a", bg: LED_BG },
    centred: true,
  },
  thought: {
    border: "single",
    frame: { fg: "#4a5060", bg: PAPER },
    fill: { bg: PAPER },
    name: { fg: "#9aa3b5", bg: PAPER, italic: true },
    text: { fg: "#b9c2d6", bg: PAPER, italic: true },
    jp: { fg: "#5a6070", bg: PAPER },
    centred: false,
  },
  system: {
    border: "single",
    frame: { fg: "#3c3c3c", bg: PAPER },
    fill: { bg: PAPER },
    name: { fg: "#7a7a7a", bg: PAPER },
    text: { fg: "#9a9a9a", bg: PAPER },
    jp: { fg: "#5a5a5a", bg: PAPER },
    centred: false,
  },
} as const satisfies Record<LineStyle, BoxLook>

export const DIALOGUE_BOX = {
  defaultStyle: "speech",
  continueGlyph: "▼",
  /** Title of the LED board box. */
  announcementTitle: "車内放送 ANNOUNCEMENT",
  /** Japanese rows kept above the English, so the English keeps room. */
  maxJpRows: 2,
  /** Columns of padding inside the border. */
  padX: 1,
  /** Shortcuts that advance, as tui names them. */
  advanceKeys: ["f", "enter"],
} as const
