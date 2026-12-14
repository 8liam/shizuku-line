import type { ItemId } from "../../lib/contracts.ts"

/** Everything the HUD draws, given each frame by the game screen. */
export interface HudState {
  /** Horizontal speed, units per second. */
  readonly speed: number
  readonly showSpeed: boolean
  /** Ticket stamps, 0 to 4. */
  readonly stamps: number
  readonly holding: ItemId | null
  readonly objective: string
  /** Interaction prompt such as "Talk to Tanabe". "[F] " is added unless it starts with "[". */
  readonly prompt: string | null
  readonly levelName: string
  readonly levelNameJp: string
  /** Coward-mode scare card, drawn as a centred box. */
  readonly card: string | null
}
