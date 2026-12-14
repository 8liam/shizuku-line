import type { EndingId } from "../../lib/contracts.ts"

export interface EndingScript {
  readonly id: EndingId
  readonly title: string
  readonly titleJp: string
  readonly lines: readonly string[]
  /** Draw the four-stamp ticket. */
  readonly ticket: boolean
  readonly sky: "dawn" | "rain"
}
