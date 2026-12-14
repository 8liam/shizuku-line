import type { BOOT_CARDS } from "./boot-screen.config.ts"

export type BootCardId = (typeof BOOT_CARDS)[number]["id"]

export interface BootOptions {
  /** Rings the terminal bell. Defaults to writing "\x07" to a TTY stdout. */
  readonly bell?: () => void
}

/** Where the sequence is: the card and how far into it, in ms. */
export interface BootPosition {
  readonly card: BootCardId
  readonly index: number
  readonly into: number
  readonly length: number
}
