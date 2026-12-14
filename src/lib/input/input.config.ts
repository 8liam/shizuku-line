/** Held-key names (tui `Key.base`) for each action. Controls are fixed, see DESIGN.md. */
export const INPUT_KEYS = {
  forward: ["w"],
  back: ["s"],
  left: ["a"],
  right: ["d"],
  turnLeft: ["left", "q"],
  turnRight: ["right", "e"],
  lookUp: ["up"],
  lookDown: ["down"],
  jump: ["space"],
  duck: ["c"],
} as const satisfies Record<string, readonly string[]>
