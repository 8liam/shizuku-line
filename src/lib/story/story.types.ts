import type { ItemId, LevelId } from "../contracts.ts"

export const PHASES = [
  /** Prologue: waiting for the tram doors. */
  "board",
  /** Stop: talk to the owner. */
  "talk",
  /** Stop: find the item. */
  "find",
  /** Stop: holding the item, bring it back. */
  "return",
  /** Kurokawa: talk to the conductor. */
  "reveal",
  /** Kurokawa: after the reveal, before the chase. Standing still here leads to `stay`. */
  "run",
  /** Kurokawa: she is running. */
  "chase",
  /** Caught. Only `retry` does anything. */
  "over",
  /** An ending played. Nothing does anything. */
  "ended",
] as const
export type Phase = (typeof PHASES)[number]

export interface StoryState {
  level: LevelId
  phase: Phase
  stamps: ItemId[]
  holding: ItemId | null
  objective: string
  /** The conductor's last stamp, given only in the true ending. */
  finalStamp: boolean
  /** Whether the stalker can catch the player right now. */
  stalkerHunting: boolean
  /** Per-level one-shots. */
  platformSeen: boolean
  windowSeen: boolean
  /** Which chatter line the conductor says next. */
  chatter: number
  /** Stay ending: armed once the player moves, then counts still seconds. */
  stayArmed: boolean
  stillSeconds: number
}
