/** Timings and symbols for the game runner. */
export const RUNNER = {
  /** Terminal bell character. */
  bell: "\x07",
  /** Longest dt the runner accepts in one update, seconds. Stalls past this are dropped. */
  maxDt: 0.25,
} as const
