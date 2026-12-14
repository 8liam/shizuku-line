import type { Key } from "tui"
import type { DialogueLine } from "../../lib/contracts.ts"

/** What the box draws: one line, revealed up to `shown` graphemes of its English text. */
export interface DialogueBoxState {
  readonly line: DialogueLine
  readonly shown: number
  /** The whole line is out; the continue hint shows. */
  readonly complete: boolean
}

export interface DialogueController {
  /** Starts a new run of lines, replacing any open one. */
  open(lines: readonly DialogueLine[]): void
  /** Reveals more text: `textSpeed` graphemes per second, 0 shows the line at once. */
  update(dtSeconds: number, textSpeed: number): void
  /** First press completes the line, the next one moves on. */
  advance(): void
  /** Advances on F or Enter. True when it took the key. */
  keys(key: Key): boolean
  /** The line on screen, or null when nothing is open. */
  state(): DialogueBoxState | null
  /** True once every line has been read, or before anything was opened. */
  done(): boolean
}
