import type { GameRunner } from "../../lib/game/game-runner.types.ts"

export interface GameScreenOptions {
  /** The running game, or null before one starts. */
  readonly runner: () => GameRunner | null
  /** The terminal reports key releases, so held keys combine and no tip is needed. */
  readonly reportsReleases: boolean
}
