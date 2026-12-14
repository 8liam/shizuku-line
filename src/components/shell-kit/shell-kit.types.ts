/** A lit-pixel mask for big block text. */
export interface BlockMask {
  readonly width: number
  readonly height: number
  lit(x: number, y: number): boolean
}

/** Tells a screen when it was entered again after being away. */
export interface EntryClock {
  /** Call once per view. True on the first frame and after a gap. */
  enter(time: number): boolean
  /** Milliseconds since the screen was entered. */
  since(time: number): number
  /** Time of the last drawn frame. */
  readonly last: number
}

export interface MenuItem<T extends string> {
  readonly id: T
  readonly label: string
}
