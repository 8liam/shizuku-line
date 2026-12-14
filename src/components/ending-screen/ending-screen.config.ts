import type { EndingId } from "../../lib/contracts.ts"
import type { EndingScript } from "./ending-screen.types.ts"

export const ENDING_SCRIPTS = {
  true: {
    id: "true",
    title: "Amagiri 3-chome, 05:12",
    titleJp: "雨霧三丁目",
    lines: [
      "You wake on the bench at the tram stop.",
      "The rain has stopped. It is the first time in twenty years.",
      "In your hand is a wet ticket with four stamps.",
      "Somewhere, a tram bell rings once, and then never again.",
    ],
    ticket: true,
    sky: "dawn",
  },
  stay: {
    id: "stay",
    title: "Between stops",
    titleJp: "次の停留所まで",
    lines: [
      "You sit down on the bench and wait.",
      "Sora takes your hand. The driver does not look back.",
      "The tram keeps going through the rain, and you keep riding.",
      "Nobody is alone in the dark any more.",
    ],
    ticket: false,
    sky: "rain",
  },
} as const satisfies Readonly<Record<EndingId, EndingScript>>

export const ENDING_TEXT = {
  continue: "enter: credits",
  skip: "enter: show all",
  ticketTitle: "SHIZUKU LINE  雫線",
  ticketLine: "ONE RIDE · TRAM No.7",
  stamp: "[済]",
} as const

export const ENDING_LOOK = {
  lineMs: 2400,
  /** Seconds the dawn takes to rise. */
  sunriseSeconds: 8,
  fadeMs: 900,
  dawnTop: 0x1c2a4a,
  dawnLow: 0xf2b27a,
  sun: 0xffe2a8,
  rainTop: 0x03050b,
  rainLow: 0x0c1830,
  tramWindow: 0x3fae7a,
  rainColumns: 0.4,
  ticketBg: 0xe8dcc0,
  ticketInk: 0x2a1a10,
  stampInk: 0xb02a2a,
  ticketWidth: 30,
} as const
