import type { Frame } from "tui"

/** The part of a tui frame input reads. Tests pass a stub. */
export type HeldSource = Pick<Frame, "held">
